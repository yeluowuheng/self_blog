package com.myspace.site.service;

import com.myspace.site.dto.PostViewResponse;

public interface PostViewService {

    PostViewResponse getViewCount(String slug);

    PostViewResponse incrementView(String slug, String ipHash);
}
