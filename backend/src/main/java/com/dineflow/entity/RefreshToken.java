package com.dineflow.entity;

import jakarta.persistence.*; import java.math.BigDecimal; import java.time.*; import java.util.*; import lombok.*;

@Entity @Table(name="refresh_tokens") @Getter @Setter public class RefreshToken extends BaseEntity { Long userId; String tokenHash; Instant expiryDate; boolean revoked=false; }
