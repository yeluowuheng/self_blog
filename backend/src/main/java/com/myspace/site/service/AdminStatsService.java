package com.myspace.site.service;

import com.myspace.site.dto.AdminStatsResponse;
import com.myspace.site.dto.PostViewResponse;

import java.util.List;

public interface AdminStatsService {

    AdminStatsResponse getStats();

    List<PostViewResponse> listAllViews();
}
