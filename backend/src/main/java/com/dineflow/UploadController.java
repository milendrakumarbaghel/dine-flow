package com.dineflow;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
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
class UploadController {
  private final RestaurantController owner;

  @Value("${dineflow.cloudinary-url}") private String url;
  @Value("${dineflow.cloudinary-cloud-name}") private String cloudName;
  @Value("${dineflow.cloudinary-api-key}") private String apiKey;
  @Value("${dineflow.cloudinary-api-secret}") private String apiSecret;

  UploadController(RestaurantController owner) {
    this.owner = owner;
  }

  @PostMapping(value = "/restaurants/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  Object upload(@PathVariable Long id, @RequestPart("file") MultipartFile file, Authentication auth)
      throws Exception {
    owner.owned(id, auth);
    if (url.isBlank() && apiSecret.isBlank()) {
      throw new IllegalArgumentException("Cloudinary is not configured");
    }
    if (file.isEmpty()
        || file.getSize() > 5_000_000
        || !List.of("image/jpeg", "image/png", "image/webp").contains(file.getContentType())) {
      throw new IllegalArgumentException("Upload a JPEG, PNG or WebP under 5 MB");
    }
    Cloudinary cloudinary = url.isBlank()
        ? new Cloudinary(ObjectUtils.asMap(
            "cloud_name", cloudName,
            "api_key", apiKey,
            "api_secret", apiSecret,
            "secure", true))
        : new Cloudinary(url);
    Map<?, ?> result = cloudinary.uploader().upload(
        file.getBytes(),
        ObjectUtils.asMap("folder", "dineflow/restaurants/" + id, "resource_type", "image"));
    return Map.of("url", result.get("secure_url"));
  }
}
