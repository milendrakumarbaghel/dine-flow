package com.dineflow.entity;

import jakarta.persistence.*; import java.math.BigDecimal; import java.time.*; import java.util.*; import lombok.*;

@MappedSuperclass @Getter @Setter public abstract class BaseEntity { @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id; @Column(name="created_at",insertable=false,updatable=false) Instant createdAt; @Column(name="updated_at",insertable=false,updatable=false) Instant updatedAt; }
