package com.myspace.site.dto;

public record AlbumPhotoResponse(
        Long id,
        String imageUrl,
        String caption,
        Integer sortOrder
) {
}
