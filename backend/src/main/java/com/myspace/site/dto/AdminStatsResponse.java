package com.myspace.site.dto;

public record AdminStatsResponse(
        long pendingMessages,
        long approvedMessages,
        long rejectedMessages,
        long totalViews
) {
}
