package com.myspace.site.controller;

import com.myspace.site.support.ApiIntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AlbumApiTest extends ApiIntegrationTest {

    @Test
    void publicListShouldReturnSeedAlbums() throws Exception {
        mockMvc.perform(get("/api/v1/albums"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(0))
                .andExpect(jsonPath("$.data.records.length()").value(3));
    }

    @Test
    void publicDetailShouldReturnPhotos() throws Exception {
        mockMvc.perform(get("/api/v1/albums/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(0))
                .andExpect(jsonPath("$.data.id").value(1))
                .andExpect(jsonPath("$.data.photos.length()").value(2));
    }

    @Test
    void adminCanCreateAndDeleteAlbum() throws Exception {
        String token = obtainAdminToken();

        MvcResult createResult = mockMvc.perform(post("/api/v1/admin/albums")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "测试相册",
                                  "description": "集成测试创建",
                                  "coverUrl": "/uploads/test.jpg",
                                  "sortOrder": 99,
                                  "photos": [
                                    {"imageUrl": "/uploads/a.jpg", "caption": "图1", "sortOrder": 1}
                                  ]
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(0))
                .andExpect(jsonPath("$.data.photos.length()").value(1))
                .andReturn();

        long albumId = objectMapper.readTree(createResult.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        mockMvc.perform(get("/api/v1/albums/" + albumId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(albumId));

        mockMvc.perform(delete("/api/v1/admin/albums/" + albumId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(0));

        mockMvc.perform(get("/api/v1/albums/" + albumId))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(404));
    }

    @Test
    void adminAlbumEndpointShouldRejectMissingToken() throws Exception {
        mockMvc.perform(get("/api/v1/admin/albums"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value(401));
    }
}
