package com.myspace.site.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.myspace.site.common.BusinessException;
import com.myspace.site.common.ResultCode;
import com.myspace.site.config.RateLimitProperties;
import com.myspace.site.constant.MessageStatus;
import com.myspace.site.dto.AdminMessageCreateRequest;
import com.myspace.site.dto.AdminMessageResponse;
import com.myspace.site.dto.AdminMessageUpdateRequest;
import com.myspace.site.dto.MessageCreateRequest;
import com.myspace.site.dto.MessageResponse;
import com.myspace.site.dto.MessageSubmitResponse;
import com.myspace.site.dto.PageResponse;
import com.myspace.site.entity.Message;
import com.myspace.site.mapper.MessageMapper;
import com.myspace.site.service.MessageNotificationService;
import com.myspace.site.service.MessageService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MessageServiceImpl implements MessageService {

    private final MessageMapper messageMapper;
    private final RateLimitProperties rateLimitProperties;
    private final MessageNotificationService messageNotificationService;

    public MessageServiceImpl(
            MessageMapper messageMapper,
            RateLimitProperties rateLimitProperties,
            MessageNotificationService messageNotificationService
    ) {
        this.messageMapper = messageMapper;
        this.rateLimitProperties = rateLimitProperties;
        this.messageNotificationService = messageNotificationService;
    }

    @Override
    public PageResponse<MessageResponse> listApproved(long page, long size) {
        return listPublicByStatus(MessageStatus.APPROVED, page, size);
    }

    @Override
    @Transactional
    public MessageSubmitResponse create(MessageCreateRequest request, String ipHash) {
        LocalDateTime oneHourAgo = LocalDateTime.now().minusHours(1);
        Long recentCount = messageMapper.selectCount(new LambdaQueryWrapper<Message>()
                .eq(Message::getIpHash, ipHash)
                .ge(Message::getCreatedAt, oneHourAgo));

        if (recentCount >= rateLimitProperties.getMessageMaxPerHour()) {
            throw new BusinessException(ResultCode.TOO_MANY_REQUESTS);
        }

        Message message = new Message();
        message.setNickname(request.nickname().trim());
        message.setContent(request.content().trim());
        message.setIpHash(ipHash);
        message.setStatus(MessageStatus.PENDING);
        message.setCreatedAt(LocalDateTime.now());
        messageMapper.insert(message);

        messageNotificationService.notifyPendingMessage(message);

        return new MessageSubmitResponse("留言已提交，审核通过后将展示在留言板");
    }

    @Override
    public PageResponse<AdminMessageResponse> listForAdmin(String status, long page, long size) {
        long safePage = Math.max(page, 1);
        long safeSize = Math.min(Math.max(size, 1), 50);

        Page<Message> pageQuery = new Page<>(safePage, safeSize);
        LambdaQueryWrapper<Message> wrapper = new LambdaQueryWrapper<Message>()
                .orderByDesc(Message::getCreatedAt);

        if (StringUtils.hasText(status)) {
            wrapper.eq(Message::getStatus, status.trim().toUpperCase());
        }

        Page<Message> result = messageMapper.selectPage(pageQuery, wrapper);
        List<AdminMessageResponse> records = result.getRecords().stream()
                .map(this::toAdminResponse)
                .toList();

        return new PageResponse<>(records, result.getTotal(), safePage, safeSize);
    }

    @Override
    @Transactional
    public AdminMessageResponse approve(Long id) {
        return updateStatus(id, MessageStatus.APPROVED);
    }

    @Override
    @Transactional
    public AdminMessageResponse reject(Long id) {
        return updateStatus(id, MessageStatus.REJECTED);
    }

    @Override
    public AdminMessageResponse getById(Long id) {
        Message message = messageMapper.selectById(id);
        if (message == null) {
            throw new BusinessException(ResultCode.NOT_FOUND, "留言不存在");
        }
        return toAdminResponse(message);
    }

    @Override
    @Transactional
    public AdminMessageResponse createByAdmin(AdminMessageCreateRequest request) {
        Message message = new Message();
        message.setNickname(request.nickname().trim());
        message.setContent(request.content().trim());
        message.setIpHash("admin");
        message.setStatus(normalizeStatus(request.status(), MessageStatus.APPROVED));
        message.setCreatedAt(LocalDateTime.now());
        messageMapper.insert(message);
        return toAdminResponse(message);
    }

    @Override
    @Transactional
    public AdminMessageResponse update(Long id, AdminMessageUpdateRequest request) {
        Message message = messageMapper.selectById(id);
        if (message == null) {
            throw new BusinessException(ResultCode.NOT_FOUND, "留言不存在");
        }
        message.setNickname(request.nickname().trim());
        message.setContent(request.content().trim());
        message.setStatus(normalizeStatus(request.status(), message.getStatus()));
        messageMapper.updateById(message);
        return toAdminResponse(message);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Message message = messageMapper.selectById(id);
        if (message == null) {
            throw new BusinessException(ResultCode.NOT_FOUND, "留言不存在");
        }
        messageMapper.deleteById(id);
    }

    private String normalizeStatus(String status, String defaultStatus) {
        if (!StringUtils.hasText(status)) {
            return defaultStatus;
        }
        String normalized = status.trim().toUpperCase();
        if (!MessageStatus.PENDING.equals(normalized)
                && !MessageStatus.APPROVED.equals(normalized)
                && !MessageStatus.REJECTED.equals(normalized)) {
            throw new BusinessException(ResultCode.BAD_REQUEST, "状态无效");
        }
        return normalized;
    }

    private AdminMessageResponse updateStatus(Long id, String status) {
        Message message = messageMapper.selectById(id);
        if (message == null) {
            throw new BusinessException(ResultCode.NOT_FOUND, "留言不存在");
        }
        message.setStatus(status);
        messageMapper.updateById(message);
        return toAdminResponse(message);
    }

    private PageResponse<MessageResponse> listPublicByStatus(String status, long page, long size) {
        long safePage = Math.max(page, 1);
        long safeSize = Math.min(Math.max(size, 1), 50);

        Page<Message> pageQuery = new Page<>(safePage, safeSize);
        LambdaQueryWrapper<Message> wrapper = new LambdaQueryWrapper<Message>()
                .eq(Message::getStatus, status)
                .orderByDesc(Message::getCreatedAt);

        Page<Message> result = messageMapper.selectPage(pageQuery, wrapper);
        List<MessageResponse> records = result.getRecords().stream()
                .map(this::toResponse)
                .toList();

        return new PageResponse<>(records, result.getTotal(), safePage, safeSize);
    }

    private MessageResponse toResponse(Message message) {
        return new MessageResponse(
                message.getId(),
                message.getNickname(),
                message.getContent(),
                message.getCreatedAt()
        );
    }

    private AdminMessageResponse toAdminResponse(Message message) {
        return new AdminMessageResponse(
                message.getId(),
                message.getNickname(),
                message.getContent(),
                message.getStatus(),
                message.getCreatedAt()
        );
    }
}
