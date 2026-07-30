package com.myspace.site.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AlbumPhotoInput(
        @NotBlank(message = "图片地址不能为空")
        @Size(max = 512, message = "图片地址过长")
        String imageUrl,

        @Size(max = 200, message = "说明不能超过 200 字")
        String caption,

        Integer sortOrder
) {
}
