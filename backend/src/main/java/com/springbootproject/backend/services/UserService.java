package com.springbootproject.backend.services;

import com.springbootproject.backend.entity.User;
import com.springbootproject.backend.repository.UserRepository;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.encrypt.TextEncryptor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {
    public final UserRepository userRepository;
    public final TextEncryptor tokenEncryptor;

    @Transactional(readOnly = true)
    public User requiredById(UUID id) {
        return userRepository.findById(id).orElseThrow(() -> {return new IllegalArgumentException("User not found with id: " + id);});
    }

    public String decryptAccessToken(User user) {
        return tokenEncryptor.decrypt(user.getAccessToken());
    }

    private static Long toLong(Object value) {
        if (value instanceof Number number){
            return number.longValue();
        }
        return Long.parseLong(value.toString());
    }

    @Transactional
public User upsertFromGitHub(Map<String, Object> attributes, String accessToken, String scopes) {
    Long githubId = toLong(attributes.get("id"));
    String login = String.valueOf(attributes.get("login"));
    String name = attributes.get("name") != null
            ? String.valueOf(attributes.get("name"))
            : login;
    String avatarUrl = attributes.get("avatar_url") != null
            ? String.valueOf(attributes.get("avatar_url"))
            : null;

    String encryptedToken = tokenEncryptor.encrypt(accessToken);

    User user = userRepository.findByGithubId(githubId).orElseGet(User::new);
    user.setGithubId(githubId);
    user.setGithubUsername(login);
    user.setDisplayName(name);
    user.setAvatarUrl(avatarUrl);
    user.setAccessToken(encryptedToken);
    user.setTokenScopes(scopes);
    return userRepository.save(user);
}

}
