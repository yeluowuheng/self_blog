package com.myspace.site.service.impl;

import com.myspace.site.config.NotificationProperties;
import com.myspace.site.entity.Message;
import com.myspace.site.service.MessageNotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.format.DateTimeFormatter;

@Service
public class MessageNotificationServiceImpl implements MessageNotificationService {

    private static final Logger log = LoggerFactory.getLogger(MessageNotificationServiceImpl.class);
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final NotificationProperties notificationProperties;
    private final JavaMailSender mailSender;

    public MessageNotificationServiceImpl(
            NotificationProperties notificationProperties,
            @Autowired(required = false) JavaMailSender mailSender
    ) {
        this.notificationProperties = notificationProperties;
        this.mailSender = mailSender;
    }

    @Override
    @Async
    public void notifyPendingMessage(Message message) {
        if (!notificationProperties.isEnabled()) {
            return;
        }

        String body = buildMessageBody(message);

        if (notificationProperties.getTelegram().isConfigured()) {
            sendTelegram(body);
        }

        if (notificationProperties.getEmail().isConfigured() && mailSender != null) {
            sendEmail(body);
        }
    }

    private String buildMessageBody(Message message) {
        String adminUrl = notificationProperties.getSiteUrl().replaceAll("/$", "") + "/admin/messages";
        return """
                新留言待审核

                昵称：%s
                内容：%s
                时间：%s

                前往审核：%s
                """.formatted(
                message.getNickname(),
                message.getContent(),
                message.getCreatedAt().format(TIME_FORMAT),
                adminUrl
        );
    }

    private void sendTelegram(String body) {
        NotificationProperties.Telegram telegram = notificationProperties.getTelegram();
        String url = "https://api.telegram.org/bot" + telegram.getBotToken() + "/sendMessage";
        String form = "chat_id=" + encode(telegram.getChatId()) + "&text=" + encode(body);

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .POST(HttpRequest.BodyPublishers.ofString(form))
                    .timeout(java.time.Duration.ofSeconds(10))
                    .build();

            HttpResponse<String> response = HttpClient.newHttpClient()
                    .send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() >= 400) {
                log.warn("Telegram 通知失败: status={}, body={}", response.statusCode(), response.body());
            }
        } catch (Exception ex) {
            log.warn("Telegram 通知异常: {}", ex.getMessage());
        }
    }

    private void sendEmail(String body) {
        NotificationProperties.Email email = notificationProperties.getEmail();

        try {
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setTo(email.getTo());
            if (email.getFrom() != null && !email.getFrom().isBlank()) {
                mail.setFrom(email.getFrom());
            }
            mail.setSubject("【MySpace】有新留言待审核");
            mail.setText(body);
            mailSender.send(mail);
        } catch (Exception ex) {
            log.warn("邮件通知异常: {}", ex.getMessage());
        }
    }

    private String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}
