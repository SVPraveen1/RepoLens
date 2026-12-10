package com.springbootproject.backend.services;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.springbootproject.backend.dto.IndexStatusResponse;
import com.springbootproject.backend.dto.RepositoryResponse;
import com.springbootproject.backend.entity.IndexStatus;
import com.springbootproject.backend.entity.Repository;
import com.springbootproject.backend.entity.User;
import com.springbootproject.backend.exceptions.NotFoundException;
import com.springbootproject.backend.repository.ReposRepository;
import com.springbootproject.backend.services.ai.RagSettings;
import com.springbootproject.backend.services.github.GithubApiClient;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class RepoService {

  private final UserService userService;
  private final ReposRepository reposRepository;
  private final GithubApiClient githubApiClient;
  private final VectorStore vectorStore;

  @Transactional
  public List<RepositoryResponse> syncAndListRepos(UUID userId) {
    long syncStartedAt = System.nanoTime();
    User user = userService.requiredById(userId);
    String token = userService.decryptAccessToken(user);

    long githubStartedAt = System.nanoTime();
    List<Map<String, Object>> remoteRepos = githubApiClient.listUserRepos(token);
    log.info("GitHub repository fetch completed: {} repositories in {} ms",
        remoteRepos.size(), elapsedMillis(githubStartedAt));

    long databaseReadStartedAt = System.nanoTime();
    Set<Long> remoteGithubRepoIds = new HashSet<>();

    List<Repository> existingRepos = reposRepository.findByUserId(userId);
    log.info("Loaded {} existing repositories from the database in {} ms",
        existingRepos.size(), elapsedMillis(databaseReadStartedAt));
    Map<Long, Repository> existingReposByGithubId = new HashMap<>();
    for (Repository existingRepo : existingRepos) {
      existingReposByGithubId.put(existingRepo.getGithubRepoId(), existingRepo);
    }

    List<Repository> repositoriesToSave = new ArrayList<>();

    for (Map<String, Object> remote : remoteRepos) {
      Long repoId = toLong(remote.get("id"));
      remoteGithubRepoIds.add(repoId);
      Repository repo = existingReposByGithubId.get(repoId);
      if (repo == null) {
        repo = new Repository();
      }

      String repoFullName = String.valueOf(remote.get("full_name"));
      String[] nameSegments = repoFullName.split("/", 2);

      repo.setUserId(userId);
      repo.setGithubRepoId(repoId);
      repo.setOwner(nameSegments.length > 0 ? nameSegments[0] : String.valueOf(remote.get("owner")));
      repo.setName(nameSegments.length > 1 ? nameSegments[1] : String.valueOf(remote.get("name")));
      repo.setFullName(repoFullName);
      repo.setPrivate(Boolean.TRUE.equals(remote.get("private")));
      repo.setDefaultBranch(
          remote.get("default_branch") != null
              ? String.valueOf(remote.get("default_branch"))
              : "main");
      repo.setLanguage(
          remote.get("language") != null
              ? String.valueOf(remote.get("language"))
              : null);
      repo.setHtmlUrl(
          remote.get("html_url") != null
              ? String.valueOf(remote.get("html_url"))
              : null);
      repo.setDescription(
          remote.get("description") != null
              ? String.valueOf(remote.get("description"))
              : null);
      repo.setUpdatedAt(Instant.now());

      if (repo.getOwner() == null || repo.getOwner().isBlank()) {
        Object ownerField = remote.get("owner");
        if (ownerField instanceof Map<?, ?> ownerDetails && ownerDetails.get("login") != null) {
          repo.setOwner(String.valueOf(ownerDetails.get("login")));
        }
      }
      repositoriesToSave.add(repo);
    }

    long databaseWriteStartedAt = System.nanoTime();
    List<Repository> saved = reposRepository.saveAllAndFlush(repositoriesToSave);
    log.info("Saved {} synced repositories to the database in {} ms",
        saved.size(), elapsedMillis(databaseWriteStartedAt));

    long cleanupStartedAt = System.nanoTime();
    List<Repository> staleRepos = existingRepos.stream()
        .filter(repo -> !remoteGithubRepoIds.contains(repo.getGithubRepoId()))
        .filter(repo -> repo.getIndexStatus() != IndexStatus.INDEXING)
        .toList();

    for (Repository staleRepo : staleRepos) {
      var filter = new FilterExpressionBuilder()
          .eq(RagSettings.METADATA_REPO_ID, staleRepo.getId().toString())
          .build();
      vectorStore.delete(filter);
    }
    reposRepository.deleteAll(staleRepos);
    reposRepository.flush();
    log.info("Removed {} stale repositories and vectors in {} ms",
        staleRepos.size(), elapsedMillis(cleanupStartedAt));

    List<RepositoryResponse> responses = saved.stream()
        .sorted((a, b) -> a.getFullName().compareToIgnoreCase(b.getFullName()))
        .map(this::toResponse)
        .toList();
    log.info("Repository sync completed in {} ms", elapsedMillis(syncStartedAt));
    return responses;
  }

  private static long elapsedMillis(long startedAt) {
    return (System.nanoTime() - startedAt) / 1_000_000;
  }

  @Transactional(readOnly = true)
  public List<RepositoryResponse> listSorted(UUID userId) {
    return reposRepository.findByUserIdOrderByFullNameAsc(userId).stream()
        .map(this::toResponse)
        .toList();
  }

  @Transactional(readOnly = true)
  public Repository requireOwned(UUID repoid, UUID userId) {
    return reposRepository.findByIdAndUserId(repoid, userId)
        .orElseThrow(() -> new NotFoundException("repository not found"));
  }

  @Transactional(readOnly = true)
  public IndexStatusResponse status(UUID repoId, UUID userId) {
    Repository repo = requireOwned(repoId, userId);
    return new IndexStatusResponse(
        repo.getId(),
        repo.getIndexStatus(),
        repo.getFilesTotal(),
        repo.getFilesProcessed(),
        repo.getChunkCount(),
        repo.getIndexedAt(),
        repo.getErrorMessage());
  }

  public RepositoryResponse toResponse(Repository repo) {
    return new RepositoryResponse(
        repo.getId(),
        repo.getGithubRepoId(),
        repo.getOwner(),
        repo.getName(),
        repo.getFullName(),
        repo.isPrivate(),
        repo.getDefaultBranch(),
        repo.getLanguage(),
        repo.getHtmlUrl(),
        repo.getDescription(),
        repo.getIndexStatus(),
        repo.getIndexedAt(),
        repo.getChunkCount(),
        repo.getFilesTotal(),
        repo.getFilesProcessed(),
        repo.getErrorMessage());
  }

  private static Long toLong(Object value) {
    if (value instanceof Number number) {
      return number.longValue();
    }
    return Long.parseLong(String.valueOf(value));
  }
}
