package com.springbootproject.backend.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

import com.springbootproject.backend.entity.Repository;

public interface ReposRepository extends JpaRepository<Repository, UUID> {
  List<Repository> findByUserIdOrderByFullNameAsc(UUID userId);

  List<Repository> findByUserId(UUID userId);

  Optional<Repository> findByIdAndUserId(UUID id, UUID userId);

  Optional<Repository> findByUserIdAndGithubRepoId(UUID userId, Long githubRepoId);

  
}