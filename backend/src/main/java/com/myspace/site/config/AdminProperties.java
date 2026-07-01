package com.myspace.site.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "app.admin")
public class AdminProperties {

    private String username = "admin";
    private String password = "change_me";
    private String jwtSecret = "please-change-this-secret-in-production";
    private long jwtExpireHours = 24;

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getJwtSecret() {
        return jwtSecret;
    }

    public void setJwtSecret(String jwtSecret) {
        this.jwtSecret = jwtSecret;
    }

    public long getJwtExpireHours() {
        return jwtExpireHours;
    }

    public void setJwtExpireHours(long jwtExpireHours) {
        this.jwtExpireHours = jwtExpireHours;
    }
}
