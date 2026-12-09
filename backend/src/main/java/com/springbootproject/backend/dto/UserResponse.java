package com.springbootproject.backend.dto;

import lombok.*;

import java.util.UUID;

@AllArgsConstructor
@NoArgsConstructor
@Builder
@Getter
@Setter
public class UserResponse {
    UUID id;
    Long githubID;
    String githubUsername;
    String displayName;
    String avatarUrl;

}
