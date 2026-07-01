package com.myspace.site.service;

import com.myspace.site.config.AdminProperties;
import com.myspace.site.dto.AdminLoginRequest;
import com.myspace.site.dto.AdminLoginResponse;
import com.myspace.site.common.BusinessException;
import com.myspace.site.common.ResultCode;
import com.myspace.site.security.JwtTokenProvider;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@Service
public class AdminAuthService {

    private final AdminProperties adminProperties;
    private final JwtTokenProvider jwtTokenProvider;

    public AdminAuthService(AdminProperties adminProperties, JwtTokenProvider jwtTokenProvider) {
        this.adminProperties = adminProperties;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    public AdminLoginResponse login(AdminLoginRequest request) {
        String username = request.username() == null ? "" : request.username().trim();
        String password = request.password() == null ? "" : request.password().trim();

        if (!constantTimeEquals(username, adminProperties.getUsername())
                || !constantTimeEquals(password, adminProperties.getPassword())) {
            throw new BusinessException(ResultCode.UNAUTHORIZED, "用户名或密码错误");
        }

        String token = jwtTokenProvider.createToken(username);
        return new AdminLoginResponse(token, adminProperties.getJwtExpireHours());
    }

    private boolean constantTimeEquals(String a, String b) {
        if (a == null || b == null) {
            return false;
        }
        byte[] aBytes = a.getBytes(StandardCharsets.UTF_8);
        byte[] bBytes = b.getBytes(StandardCharsets.UTF_8);
        if (aBytes.length != bBytes.length) {
            return false;
        }
        return MessageDigest.isEqual(aBytes, bBytes);
    }
}
