package com.myspace.site.controller;

import com.myspace.site.common.Result;
import com.myspace.site.dto.AlbumDetailResponse;
import com.myspace.site.dto.AlbumResponse;
import com.myspace.site.dto.PageResponse;
import com.myspace.site.service.AlbumService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/albums")
public class AlbumController {

    private final AlbumService albumService;

    public AlbumController(AlbumService albumService) {
        this.albumService = albumService;
    }

    @GetMapping
    public Result<PageResponse<AlbumResponse>> list(
            @RequestParam(defaultValue = "1") long page,
            @RequestParam(defaultValue = "12") long size
    ) {
        return Result.ok(albumService.listPublic(page, size));
    }

    @GetMapping("/{id}")
    public Result<AlbumDetailResponse> get(@PathVariable Long id) {
        return Result.ok(albumService.getPublicById(id));
    }
}
