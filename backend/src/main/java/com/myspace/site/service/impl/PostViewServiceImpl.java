package com.myspace.site.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.myspace.site.config.RateLimitProperties;
import com.myspace.site.dto.PostViewResponse;
import com.myspace.site.entity.PostView;
import com.myspace.site.entity.PostViewLog;
import com.myspace.site.mapper.PostViewLogMapper;
import com.myspace.site.mapper.PostViewMapper;
import com.myspace.site.service.PostViewService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class PostViewServiceImpl implements PostViewService {

    private final PostViewMapper postViewMapper;
    private final PostViewLogMapper postViewLogMapper;
    private final RateLimitProperties rateLimitProperties;

    public PostViewServiceImpl(
            PostViewMapper postViewMapper,
            PostViewLogMapper postViewLogMapper,
            RateLimitProperties rateLimitProperties
    ) {
        this.postViewMapper = postViewMapper;
        this.postViewLogMapper = postViewLogMapper;
        this.rateLimitProperties = rateLimitProperties;
    }

    @Override
    public PostViewResponse getViewCount(String slug) {
        PostView postView = findBySlug(slug);
        long count = postView == null ? 0L : postView.getViewCount();
        return new PostViewResponse(slug, count);
    }

    @Override
    @Transactional
    public PostViewResponse incrementView(String slug, String ipHash) {
        String normalizedSlug = slug.trim();
        if (normalizedSlug.isEmpty()) {
            return new PostViewResponse(normalizedSlug, 0L);
        }

        if (!shouldCountView(normalizedSlug, ipHash)) {
            return getViewCount(normalizedSlug);
        }

        PostView postView = findBySlug(normalizedSlug);
        if (postView == null) {
            postView = new PostView();
            postView.setSlug(normalizedSlug);
            postView.setViewCount(1L);
            postView.setUpdatedAt(LocalDateTime.now());
            postViewMapper.insert(postView);
        } else {
            postView.setViewCount(postView.getViewCount() + 1);
            postView.setUpdatedAt(LocalDateTime.now());
            postViewMapper.updateById(postView);
        }

        PostViewLog log = new PostViewLog();
        log.setSlug(normalizedSlug);
        log.setIpHash(ipHash);
        log.setViewedAt(LocalDateTime.now());
        postViewLogMapper.insert(log);

        return new PostViewResponse(normalizedSlug, postView.getViewCount());
    }

    private boolean shouldCountView(String slug, String ipHash) {
        LocalDateTime cooldownSince = LocalDateTime.now()
                .minusHours(rateLimitProperties.getViewCooldownHours());

        Long recent = postViewLogMapper.selectCount(new LambdaQueryWrapper<PostViewLog>()
                .eq(PostViewLog::getSlug, slug)
                .eq(PostViewLog::getIpHash, ipHash)
                .ge(PostViewLog::getViewedAt, cooldownSince));

        return recent == 0;
    }

    private PostView findBySlug(String slug) {
        return postViewMapper.selectOne(new LambdaQueryWrapper<PostView>()
                .eq(PostView::getSlug, slug)
                .last("LIMIT 1"));
    }
}
