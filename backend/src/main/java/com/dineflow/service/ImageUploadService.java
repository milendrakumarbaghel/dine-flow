package com.dineflow.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.dineflow.exception.BadRequestException;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ImageUploadService {
  @Value("${dineflow.cloudinary-url}") private String url;
  @Value("${dineflow.cloudinary-cloud-name}") private String cloudName;
  @Value("${dineflow.cloudinary-api-key}") private String apiKey;
  @Value("${dineflow.cloudinary-api-secret}") private String apiSecret;

  public String upload(Long restaurantId, MultipartFile file) throws Exception {
    if (url.isBlank() && apiSecret.isBlank()) {
      throw new BadRequestException("Cloudinary is not configured");
    }
    if (file.isEmpty()
        || file.getSize() > 5_000_000
        || !List.of("image/jpeg", "image/png", "image/webp").contains(file.getContentType())) {
      throw new BadRequestException("Upload a JPEG, PNG or WebP under 5 MB");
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
        ObjectUtils.asMap("folder", "dineflow/restaurants/" + restaurantId, "resource_type", "image"));
    return (String) result.get("secure_url");
  }
}
