package com.myspace.site.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AdminMessageUpdateRequest(
        @NotBlank(message = "昵称不能为空")
        @Size(min = 1, max = 32, message = "昵称长度需在 1-32 字之间")
        String nickname,

        @NotBlank(message = "留言内容不能为空")
        @Size(min = 1, max = 500, message = "留言内容不能超过 500 字")
        String content,

        @NotBlank(message = "状态不能为空")
        @Pattern(regexp = "PENDING|APPROVED|REJECTED", message = "状态无效")
        String status
) {
}
