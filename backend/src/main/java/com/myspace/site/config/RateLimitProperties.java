package com.myspace.site.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "app.rate-limit")
public class RateLimitProperties {

    private int messageMaxPerHour = 3;
    private int viewCooldownHours = 24;

    public int getMessageMaxPerHour() {
        return messageMaxPerHour;
    }

    public void setMessageMaxPerHour(int messageMaxPerHour) {
        this.messageMaxPerHour = messageMaxPerHour;
    }

    public int getViewCooldownHours() {
        return viewCooldownHours;
    }

    public void setViewCooldownHours(int viewCooldownHours) {
        this.viewCooldownHours = viewCooldownHours;
    }
}
