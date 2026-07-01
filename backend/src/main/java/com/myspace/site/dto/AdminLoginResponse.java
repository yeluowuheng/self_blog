package com.myspace.site.dto;

public record AdminLoginResponse(
        String token,
        long expiresInHours
) {
}
