package com.myspace.site.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record AlbumDetailResponse(
        Long id,
        String title,
        String description,
        String coverUrl,
        String location,
        LocalDate takenAt,
        Integer sortOrder,
        LocalDateTime createdAt,
        List<AlbumPhotoResponse> photos
) {
}
