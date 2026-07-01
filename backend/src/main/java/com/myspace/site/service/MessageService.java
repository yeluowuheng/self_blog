package com.myspace.site.service;

import com.myspace.site.dto.AdminMessageCreateRequest;
import com.myspace.site.dto.AdminMessageResponse;
import com.myspace.site.dto.AdminMessageUpdateRequest;
import com.myspace.site.dto.MessageCreateRequest;
import com.myspace.site.dto.MessageResponse;
import com.myspace.site.dto.MessageSubmitResponse;
import com.myspace.site.dto.PageResponse;

public interface MessageService {

    PageResponse<MessageResponse> listApproved(long page, long size);

    MessageSubmitResponse create(MessageCreateRequest request, String ipHash);

    PageResponse<AdminMessageResponse> listForAdmin(String status, long page, long size);

    AdminMessageResponse approve(Long id);

    AdminMessageResponse reject(Long id);

    AdminMessageResponse getById(Long id);

    AdminMessageResponse createByAdmin(AdminMessageCreateRequest request);

    AdminMessageResponse update(Long id, AdminMessageUpdateRequest request);

    void delete(Long id);
}
