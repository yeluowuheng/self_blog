package com.myspace.site.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.StringUtils;

@ConfigurationProperties(prefix = "app.notify")
public class NotificationProperties {

    private String siteUrl = "http://localhost:3000";
    private Telegram telegram = new Telegram();
    private Email email = new Email();

    public boolean isEnabled() {
        return telegram.isConfigured() || email.isConfigured();
    }

    public String getSiteUrl() {
        return siteUrl;
    }

    public void setSiteUrl(String siteUrl) {
        this.siteUrl = siteUrl;
    }

    public Telegram getTelegram() {
        return telegram;
    }

    public void setTelegram(Telegram telegram) {
        this.telegram = telegram;
    }

    public Email getEmail() {
        return email;
    }

    public void setEmail(Email email) {
        this.email = email;
    }

    public static class Telegram {
        private String botToken = "";
        private String chatId = "";

        public boolean isConfigured() {
            return StringUtils.hasText(botToken) && StringUtils.hasText(chatId);
        }

        public String getBotToken() {
            return botToken;
        }

        public void setBotToken(String botToken) {
            this.botToken = botToken;
        }

        public String getChatId() {
            return chatId;
        }

        public void setChatId(String chatId) {
            this.chatId = chatId;
        }
    }

    public static class Email {
        private String to = "";
        private String from = "";

        public boolean isConfigured() {
            return StringUtils.hasText(to);
        }

        public String getTo() {
            return to;
        }

        public void setTo(String to) {
            this.to = to;
        }

        public String getFrom() {
            return from;
        }

        public void setFrom(String from) {
            this.from = from;
        }
    }
}
