package com.myspace.site.controller;

import com.myspace.site.common.Result;
import com.myspace.site.dto.AdminStatsResponse;
import com.myspace.site.dto.PostViewResponse;
import com.myspace.site.service.AdminStatsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminStatsController {

    private final AdminStatsService adminStatsService;

    public AdminStatsController(AdminStatsService adminStatsService) {
        this.adminStatsService = adminStatsService;
    }

    @GetMapping("/stats")
    public Result<AdminStatsResponse> stats() {
        return Result.ok(adminStatsService.getStats());
    }

    @GetMapping("/views")
    public Result<List<PostViewResponse>> views() {
        return Result.ok(adminStatsService.listAllViews());
    }
}
