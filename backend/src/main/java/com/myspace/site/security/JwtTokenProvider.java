package com.myspace.site.security;

import com.myspace.site.config.AdminProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

@Component
public class JwtTokenProvider {

    private final AdminProperties adminProperties;
    private final SecretKey secretKey;

    public JwtTokenProvider(AdminProperties adminProperties) {
        this.adminProperties = adminProperties;
        this.secretKey = Keys.hmacShaKeyFor(
                adminProperties.getJwtSecret().getBytes(StandardCharsets.UTF_8)
        );
    }

    public String createToken(String username) {
        Instant now = Instant.now();
        Instant expiry = now.plusSeconds(adminProperties.getJwtExpireHours() * 3600);

        return Jwts.builder()
                .subject(username)
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(secretKey)
                .compact();
    }

    public String validateAndGetUsername(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
        return claims.getSubject();
    }
}
