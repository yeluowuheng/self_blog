package com.myspace.site.dto;

public record PostViewResponse(
        String slug,
        long viewCount
) {
}
