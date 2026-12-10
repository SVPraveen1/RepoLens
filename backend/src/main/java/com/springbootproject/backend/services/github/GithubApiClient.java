package com.springbootproject.backend.services.github;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class GithubApiClient {

  private static final String API_BASE = "https://api.github.com";

  private static final ParameterizedTypeReference<List<Map<String, Object>>> LIST_MAP =
      new ParameterizedTypeReference<>() {};
  private static final ParameterizedTypeReference<Map<String, Object>> MAP =
  new ParameterizedTypeReference<>() {};

  private final RestClient.Builder restClientBuilder;

  public List<Map<String, Object>> listUserRepos(String accessToken) {
    List<Map<String, Object>> allrepos = new ArrayList<>();
    int page =1;
    final int PAGE_SIZE = 100;
     while(page<=10){
      final int CurrentPage = page;
      log.info("Requesting GitHub repositories, page {}", CurrentPage);
      List<Map<String, Object>> pageRepos = client(accessToken)
          .get()
          .uri(uriBuilder -> uriBuilder
              .path("/user/repos")
              .queryParam("affiliation", "owner,collaborator,organization_member")
              .queryParam("sort", "updated")
              .queryParam("per_page", PAGE_SIZE)
              .queryParam("page", CurrentPage)
              .build())
          .retrieve()
          .body(LIST_MAP);
      log.info("Received {} repositories from GitHub page {}",
          pageRepos == null ? 0 : pageRepos.size(), CurrentPage);

      if (pageRepos == null || pageRepos.isEmpty()) {
        break;
      }

      allrepos.addAll(pageRepos);
      
      page++;


      if (pageRepos.size() < PAGE_SIZE) {
        break;
      }
    }

    return allrepos;
  }

  public Map<String, Object> getRepoTree(String accessToken, String owner, String repo, String branch) {
    return client(accessToken)
        .get()
        .uri("/repos/{owner}/{repo}/git/trees/{branch}?recursive=1", owner, repo, branch)
        .retrieve()
        .body(MAP);
  }

  public String getFileContent(String accessToken, String owner, String repo, String path) {
    Map<String, Object> response = client(accessToken)
        .get()
        .uri("/repos/{owner}/{repo}/contents/{path}", owner, repo, path)
        .retrieve()
        .body(MAP);

    if (response == null) {
      return null;
    }

    Object encodingobj = response.get("encoding");
    Object contentobj = response.get("content");

    if ("base64".equals(String.valueOf(encodingobj))) {
      String raw = String.valueOf(contentobj).replaceAll("\\s+", "");
      return new String(Base64.getDecoder().decode(raw), StandardCharsets.UTF_8);
    }

    return String.valueOf(contentobj);
  }

  private RestClient client(String accessToken) {
    return restClientBuilder
        .baseUrl(API_BASE)
        .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
        .defaultHeader(HttpHeaders.ACCEPT, "application/vnd.github+json")
        .defaultHeader("X-GitHub-Api-Version", "2022-11-28")
        .defaultHeader(HttpHeaders.USER_AGENT, "DevPilot")
        .build();
  }
}
