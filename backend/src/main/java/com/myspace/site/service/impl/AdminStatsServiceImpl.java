package com.myspace.site.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.myspace.site.constant.MessageStatus;
import com.myspace.site.dto.AdminStatsResponse;
import com.myspace.site.dto.PostViewResponse;
import com.myspace.site.entity.Message;
import com.myspace.site.entity.PostView;
import com.myspace.site.mapper.MessageMapper;
import com.myspace.site.mapper.PostViewMapper;
import com.myspace.site.service.AdminStatsService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminStatsServiceImpl implements AdminStatsService {

    private final MessageMapper messageMapper;
    private final PostViewMapper postViewMapper;

    public AdminStatsServiceImpl(MessageMapper messageMapper, PostViewMapper postViewMapper) {
        this.messageMapper = messageMapper;
        this.postViewMapper = postViewMapper;
    }

    @Override
    public AdminStatsResponse getStats() {
        long pending = countMessages(MessageStatus.PENDING);
        long approved = countMessages(MessageStatus.APPROVED);
        long rejected = countMessages(MessageStatus.REJECTED);
        long totalViews = sumViews();
        return new AdminStatsResponse(pending, approved, rejected, totalViews);
    }

    @Override
    public List<PostViewResponse> listAllViews() {
        return postViewMapper.selectList(new LambdaQueryWrapper<PostView>()
                        .orderByDesc(PostView::getViewCount))
                .stream()
                .map(v -> new PostViewResponse(v.getSlug(), v.getViewCount()))
                .toList();
    }

    private long countMessages(String status) {
        return messageMapper.selectCount(new LambdaQueryWrapper<Message>()
                .eq(Message::getStatus, status));
    }

    private long sumViews() {
        List<PostView> views = postViewMapper.selectList(null);
        return views.stream().mapToLong(PostView::getViewCount).sum();
    }
}
