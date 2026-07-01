package com.myspace.site.dto;

import java.time.LocalDateTime;

public record MessageResponse(
        Long id,
        String nickname,
        String content,
        LocalDateTime createdAt
) {
}
