package com.dineflow.controller;

import com.dineflow.service.ImageUploadService;
import java.util.Map;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/owner")
public class UploadController {
  private final RestaurantController owner;
  private final ImageUploadService images;

  UploadController(RestaurantController owner, ImageUploadService images) {
    this.owner = owner;
    this.images = images;
  }

  @PostMapping(value = "/restaurants/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  Object upload(@PathVariable Long id, @RequestPart("file") MultipartFile file, Authentication auth)
      throws Exception {
    owner.owned(id, auth);
    return Map.of("url", images.upload(id, file));
  }
}
