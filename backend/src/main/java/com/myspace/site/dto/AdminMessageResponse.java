package com.myspace.site.dto;

import java.time.LocalDateTime;

public record AdminMessageResponse(
        Long id,
        String nickname,
        String content,
        String status,
        LocalDateTime createdAt
) {
}
