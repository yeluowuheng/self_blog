package com.myspace.site.controller;

import com.myspace.site.support.ApiIntegrationTest;
import org.junit.jupiter.api.Test;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class PostViewApiTest extends ApiIntegrationTest {

    @Test
    void incrementViewShouldCreateCount() throws Exception {
        mockMvc.perform(post("/api/v1/posts/hello-world/views"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(0))
                .andExpect(jsonPath("$.data.slug").value("hello-world"))
                .andExpect(jsonPath("$.data.viewCount").value(1));

        mockMvc.perform(get("/api/v1/posts/hello-world/views"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.viewCount").value(1));
    }

    @Test
    void sameIpShouldNotIncrementWithinCooldown() throws Exception {
        mockMvc.perform(post("/api/v1/posts/cooldown-test/views"))
                .andExpect(jsonPath("$.data.viewCount").value(1));

        mockMvc.perform(post("/api/v1/posts/cooldown-test/views"))
                .andExpect(jsonPath("$.data.viewCount").value(1));
    }
}
