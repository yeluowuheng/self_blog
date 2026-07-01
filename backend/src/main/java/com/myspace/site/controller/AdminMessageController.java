package com.myspace.site.controller;

import com.myspace.site.common.Result;
import com.myspace.site.dto.AdminMessageCreateRequest;
import com.myspace.site.dto.AdminMessageResponse;
import com.myspace.site.dto.AdminMessageUpdateRequest;
import com.myspace.site.dto.PageResponse;
import com.myspace.site.service.MessageService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/messages")
public class AdminMessageController {

    private final MessageService messageService;

    public AdminMessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    @GetMapping
    public Result<PageResponse<AdminMessageResponse>> list(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") long page,
            @RequestParam(defaultValue = "20") long size
    ) {
        return Result.ok(messageService.listForAdmin(status, page, size));
    }

    @GetMapping("/{id}")
    public Result<AdminMessageResponse> get(@PathVariable Long id) {
        return Result.ok(messageService.getById(id));
    }

    @PostMapping
    public Result<AdminMessageResponse> create(@Valid @RequestBody AdminMessageCreateRequest request) {
        return Result.ok(messageService.createByAdmin(request));
    }

    @PutMapping("/{id}")
    public Result<AdminMessageResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody AdminMessageUpdateRequest request
    ) {
        return Result.ok(messageService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        messageService.delete(id);
        return Result.ok();
    }

    @PatchMapping("/{id}/approve")
    public Result<AdminMessageResponse> approve(@PathVariable Long id) {
        return Result.ok(messageService.approve(id));
    }

    @PatchMapping("/{id}/reject")
    public Result<AdminMessageResponse> reject(@PathVariable Long id) {
        return Result.ok(messageService.reject(id));
    }
}
