package com.myspace.site.controller;

import com.myspace.site.common.Result;
import com.myspace.site.dto.AdminAlbumCreateRequest;
import com.myspace.site.dto.AdminAlbumUpdateRequest;
import com.myspace.site.dto.AlbumDetailResponse;
import com.myspace.site.dto.AlbumResponse;
import com.myspace.site.dto.PageResponse;
import com.myspace.site.service.AlbumService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/albums")
public class AdminAlbumController {

    private final AlbumService albumService;

    public AdminAlbumController(AlbumService albumService) {
        this.albumService = albumService;
    }

    @GetMapping
    public Result<PageResponse<AlbumResponse>> list(
            @RequestParam(defaultValue = "1") long page,
            @RequestParam(defaultValue = "20") long size
    ) {
        return Result.ok(albumService.listForAdmin(page, size));
    }

    @GetMapping("/{id}")
    public Result<AlbumDetailResponse> get(@PathVariable Long id) {
        return Result.ok(albumService.getById(id));
    }

    @PostMapping
    public Result<AlbumDetailResponse> create(@Valid @RequestBody AdminAlbumCreateRequest request) {
        return Result.ok(albumService.create(request));
    }

    @PutMapping("/{id}")
    public Result<AlbumDetailResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody AdminAlbumUpdateRequest request
    ) {
        return Result.ok(albumService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        albumService.delete(id);
        return Result.ok();
    }
}
