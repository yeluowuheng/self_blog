package com.myspace.site.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.myspace.site.common.BusinessException;
import com.myspace.site.common.ResultCode;
import com.myspace.site.dto.AdminAlbumCreateRequest;
import com.myspace.site.dto.AdminAlbumUpdateRequest;
import com.myspace.site.dto.AlbumDetailResponse;
import com.myspace.site.dto.AlbumPhotoInput;
import com.myspace.site.dto.AlbumPhotoResponse;
import com.myspace.site.dto.AlbumResponse;
import com.myspace.site.dto.PageResponse;
import com.myspace.site.entity.Album;
import com.myspace.site.entity.AlbumPhoto;
import com.myspace.site.mapper.AlbumMapper;
import com.myspace.site.mapper.AlbumPhotoMapper;
import com.myspace.site.service.AlbumService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AlbumServiceImpl implements AlbumService {

    private final AlbumMapper albumMapper;
    private final AlbumPhotoMapper albumPhotoMapper;

    public AlbumServiceImpl(AlbumMapper albumMapper, AlbumPhotoMapper albumPhotoMapper) {
        this.albumMapper = albumMapper;
        this.albumPhotoMapper = albumPhotoMapper;
    }

    @Override
    public PageResponse<AlbumResponse> listPublic(long page, long size) {
        return listAlbums(page, size);
    }

    @Override
    public AlbumDetailResponse getPublicById(Long id) {
        return getDetail(id);
    }

    @Override
    public PageResponse<AlbumResponse> listForAdmin(long page, long size) {
        return listAlbums(page, size);
    }

    @Override
    public AlbumDetailResponse getById(Long id) {
        return getDetail(id);
    }

    @Override
    @Transactional
    public AlbumDetailResponse create(AdminAlbumCreateRequest request) {
        Album album = new Album();
        applyAlbumFields(album, request.title(), request.description(), request.coverUrl(),
                request.location(), request.takenAt(), request.sortOrder());
        album.setCreatedAt(LocalDateTime.now());
        albumMapper.insert(album);
        savePhotos(album.getId(), request.photos());
        return getDetail(album.getId());
    }

    @Override
    @Transactional
    public AlbumDetailResponse update(Long id, AdminAlbumUpdateRequest request) {
        Album album = requireAlbum(id);
        applyAlbumFields(album, request.title(), request.description(), request.coverUrl(),
                request.location(), request.takenAt(), request.sortOrder());
        albumMapper.updateById(album);
        deletePhotosByAlbumId(id);
        savePhotos(id, request.photos());
        return getDetail(id);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        requireAlbum(id);
        albumMapper.deleteById(id);
    }

    private PageResponse<AlbumResponse> listAlbums(long page, long size) {
        long safePage = Math.max(page, 1);
        long safeSize = Math.min(Math.max(size, 1), 50);

        Page<Album> pageQuery = new Page<>(safePage, safeSize);
        LambdaQueryWrapper<Album> wrapper = new LambdaQueryWrapper<Album>()
                .orderByDesc(Album::getSortOrder)
                .orderByDesc(Album::getCreatedAt);

        Page<Album> result = albumMapper.selectPage(pageQuery, wrapper);
        List<AlbumResponse> records = result.getRecords().stream()
                .map(this::toResponse)
                .toList();

        return new PageResponse<>(records, result.getTotal(), safePage, safeSize);
    }

    private AlbumDetailResponse getDetail(Long id) {
        Album album = requireAlbum(id);
        List<AlbumPhotoResponse> photos = listPhotos(id).stream()
                .map(this::toPhotoResponse)
                .toList();
        return toDetailResponse(album, photos);
    }

    private Album requireAlbum(Long id) {
        Album album = albumMapper.selectById(id);
        if (album == null) {
            throw new BusinessException(ResultCode.NOT_FOUND, "相册不存在");
        }
        return album;
    }

    private void applyAlbumFields(
            Album album,
            String title,
            String description,
            String coverUrl,
            String location,
            java.time.LocalDate takenAt,
            Integer sortOrder
    ) {
        album.setTitle(title.trim());
        album.setDescription(StringUtils.hasText(description) ? description.trim() : null);
        album.setCoverUrl(coverUrl.trim());
        album.setLocation(StringUtils.hasText(location) ? location.trim() : null);
        album.setTakenAt(takenAt);
        album.setSortOrder(sortOrder != null ? sortOrder : 0);
    }

    private void savePhotos(Long albumId, List<AlbumPhotoInput> photos) {
        if (photos == null || photos.isEmpty()) {
            return;
        }
        int index = 0;
        for (AlbumPhotoInput input : photos) {
            AlbumPhoto photo = new AlbumPhoto();
            photo.setAlbumId(albumId);
            photo.setImageUrl(input.imageUrl().trim());
            photo.setCaption(StringUtils.hasText(input.caption()) ? input.caption().trim() : null);
            photo.setSortOrder(input.sortOrder() != null ? input.sortOrder() : index);
            albumPhotoMapper.insert(photo);
            index++;
        }
    }

    private void deletePhotosByAlbumId(Long albumId) {
        albumPhotoMapper.delete(new LambdaQueryWrapper<AlbumPhoto>()
                .eq(AlbumPhoto::getAlbumId, albumId));
    }

    private List<AlbumPhoto> listPhotos(Long albumId) {
        return albumPhotoMapper.selectList(new LambdaQueryWrapper<AlbumPhoto>()
                .eq(AlbumPhoto::getAlbumId, albumId)
                .orderByAsc(AlbumPhoto::getSortOrder)
                .orderByAsc(AlbumPhoto::getId));
    }

    private long countPhotos(Long albumId) {
        return albumPhotoMapper.selectCount(new LambdaQueryWrapper<AlbumPhoto>()
                .eq(AlbumPhoto::getAlbumId, albumId));
    }

    private AlbumResponse toResponse(Album album) {
        return new AlbumResponse(
                album.getId(),
                album.getTitle(),
                album.getDescription(),
                album.getCoverUrl(),
                album.getLocation(),
                album.getTakenAt(),
                album.getSortOrder(),
                album.getCreatedAt(),
                countPhotos(album.getId())
        );
    }

    private AlbumDetailResponse toDetailResponse(Album album, List<AlbumPhotoResponse> photos) {
        return new AlbumDetailResponse(
                album.getId(),
                album.getTitle(),
                album.getDescription(),
                album.getCoverUrl(),
                album.getLocation(),
                album.getTakenAt(),
                album.getSortOrder(),
                album.getCreatedAt(),
                photos
        );
    }

    private AlbumPhotoResponse toPhotoResponse(AlbumPhoto photo) {
        return new AlbumPhotoResponse(
                photo.getId(),
                photo.getImageUrl(),
                photo.getCaption(),
                photo.getSortOrder()
        );
    }
}
