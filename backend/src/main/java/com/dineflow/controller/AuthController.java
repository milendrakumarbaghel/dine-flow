package com.dineflow.controller;

import com.dineflow.dto.LoginRequest;
import com.dineflow.dto.RefreshRequest;
import com.dineflow.dto.RegisterRequest;
import com.dineflow.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final AuthService auth;

  public AuthController(AuthService auth) {
    this.auth = auth;
  }

  @PostMapping("/register")
  Object register(@Valid @RequestBody RegisterRequest request) {
    return auth.register(request);
  }

  @PostMapping("/login")
  Object login(@Valid @RequestBody LoginRequest request) {
    return auth.login(request);
  }

  @PostMapping("/refresh")
  Object refresh(@RequestBody RefreshRequest request) {
    return auth.refresh(request);
  }

  @PostMapping("/logout")
  void logout(@RequestBody RefreshRequest request) {
    auth.logout(request);
  }

  @GetMapping("/me")
  Object me(Authentication authentication) {
    return auth.me(authentication);
  }
}
