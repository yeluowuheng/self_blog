package com.myspace.site.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public record AdminAlbumUpdateRequest(
        @NotBlank(message = "标题不能为空")
        @Size(min = 1, max = 64, message = "标题长度需在 1-64 字之间")
        String title,

        @Size(max = 300, message = "描述不能超过 300 字")
        String description,

        @NotBlank(message = "封面地址不能为空")
        @Size(max = 512, message = "封面地址过长")
        String coverUrl,

        @Size(max = 64, message = "地点不能超过 64 字")
        String location,

        LocalDate takenAt,

        Integer sortOrder,

        @Valid
        List<AlbumPhotoInput> photos
) {
}
