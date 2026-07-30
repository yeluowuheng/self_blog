package com.myspace.site.service;

import com.myspace.site.dto.AdminAlbumCreateRequest;
import com.myspace.site.dto.AdminAlbumUpdateRequest;
import com.myspace.site.dto.AlbumDetailResponse;
import com.myspace.site.dto.AlbumResponse;
import com.myspace.site.dto.PageResponse;

public interface AlbumService {

    PageResponse<AlbumResponse> listPublic(long page, long size);

    AlbumDetailResponse getPublicById(Long id);

    PageResponse<AlbumResponse> listForAdmin(long page, long size);

    AlbumDetailResponse getById(Long id);

    AlbumDetailResponse create(AdminAlbumCreateRequest request);

    AlbumDetailResponse update(Long id, AdminAlbumUpdateRequest request);

    void delete(Long id);
}
