package com.myspace.site.controller;

import com.myspace.site.common.Result;
import com.myspace.site.dto.MessageCreateRequest;
import com.myspace.site.dto.MessageResponse;
import com.myspace.site.dto.MessageSubmitResponse;
import com.myspace.site.dto.PageResponse;
import com.myspace.site.service.MessageService;
import com.myspace.site.util.IpHashUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/messages")
public class MessageController {

    private final MessageService messageService;

    public MessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    @GetMapping
    public Result<PageResponse<MessageResponse>> list(
            @RequestParam(defaultValue = "1") long page,
            @RequestParam(defaultValue = "10") long size
    ) {
        return Result.ok(messageService.listApproved(page, size));
    }

    @PostMapping
    public Result<MessageSubmitResponse> create(
            @Valid @RequestBody MessageCreateRequest request,
            HttpServletRequest httpRequest
    ) {
        String ipHash = IpHashUtil.hash(httpRequest);
        return Result.ok(messageService.create(request, ipHash));
    }
}
