package com.dineflow.service;

import com.dineflow.dto.LoginRequest;
import com.dineflow.dto.RefreshRequest;
import com.dineflow.dto.RegisterRequest;
import com.dineflow.entity.AppUser;
import com.dineflow.entity.RefreshToken;
import com.dineflow.repository.RefreshRepo;
import com.dineflow.repository.UserRepo;
import com.dineflow.security.Tokens;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
  private final UserRepo users;
  private final RefreshRepo refreshes;
  private final PasswordEncoder encoder;
  private final Tokens tokens;

  public AuthService(UserRepo users, RefreshRepo refreshes, PasswordEncoder encoder, Tokens tokens) {
    this.users = users;
    this.refreshes = refreshes;
    this.encoder = encoder;
    this.tokens = tokens;
  }

  public Object register(RegisterRequest request) {
    if (users.findByEmailIgnoreCase(request.email()).isPresent()) {
      throw new IllegalArgumentException("Email already registered");
    }
    AppUser user = new AppUser();
    user.setName(request.name());
    user.setEmail(request.email().toLowerCase(Locale.ROOT));
    user.setPassword(encoder.encode(request.password()));
    user.setPhone(request.phone());
    users.save(user);
    return session(user);
  }

  public Object login(LoginRequest request) {
    AppUser user = users.findByEmailIgnoreCase(request.email())
        .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));
    if (!user.isActive() || !encoder.matches(request.password(), user.getPassword())) {
      throw new IllegalArgumentException("Invalid credentials");
    }
    return session(user);
  }

  public Object refresh(RefreshRequest request) {
    RefreshToken old = refreshes.findByTokenHashAndRevokedFalse(hash(request.refreshToken()))
        .filter(token -> token.getExpiryDate().isAfter(Instant.now()))
        .orElseThrow(() -> new IllegalArgumentException("Invalid refresh token"));
    old.setRevoked(true);
    refreshes.save(old);
    AppUser user = users.findById(old.getUserId()).filter(AppUser::isActive).orElseThrow();
    return session(user);
  }

  public void logout(RefreshRequest request) {
    refreshes.findByTokenHashAndRevokedFalse(hash(request.refreshToken())).ifPresent(token -> {
      token.setRevoked(true);
      refreshes.save(token);
    });
  }

  public Object me(Authentication authentication) {
    return users.findById(Long.valueOf(authentication.getName()))
        .map(user -> Map.of("id", user.getId(), "name", user.getName(),
            "email", user.getEmail(), "role", user.getRole()))
        .orElseThrow();
  }

  private Object session(AppUser user) {
    String raw = UUID.randomUUID() + "." + UUID.randomUUID();
    RefreshToken token = new RefreshToken();
    token.setUserId(user.getId());
    token.setTokenHash(hash(raw));
    token.setExpiryDate(Instant.now().plus(Duration.ofDays(30)));
    refreshes.save(token);
    return Map.of("accessToken", tokens.issue(user), "refreshToken", raw,
        "user", Map.of("id", user.getId(), "name", user.getName(),
            "email", user.getEmail(), "role", user.getRole()));
  }

  private static String hash(String value) {
    try {
      byte[] bytes = MessageDigest.getInstance("SHA-256").digest(value.getBytes());
      return HexFormat.of().formatHex(bytes);
    } catch (Exception e) {
      throw new IllegalStateException(e);
    }
  }
}
