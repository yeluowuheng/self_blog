package com.myspace.site.controller;

import com.myspace.site.common.Result;
import com.myspace.site.dto.PostViewResponse;
import com.myspace.site.service.PostViewService;
import com.myspace.site.util.IpHashUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/posts/{slug}/views")
public class PostViewController {

    private final PostViewService postViewService;

    public PostViewController(PostViewService postViewService) {
        this.postViewService = postViewService;
    }

    @GetMapping
    public Result<PostViewResponse> getViews(@PathVariable String slug) {
        return Result.ok(postViewService.getViewCount(slug));
    }

    @PostMapping
    public Result<PostViewResponse> incrementViews(
            @PathVariable String slug,
            HttpServletRequest httpRequest
    ) {
        String ipHash = IpHashUtil.hash(httpRequest);
        return Result.ok(postViewService.incrementView(slug, ipHash));
    }
}
