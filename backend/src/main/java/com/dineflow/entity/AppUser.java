package com.dineflow.entity;

import jakarta.persistence.*; import java.math.BigDecimal; import java.time.*; import java.util.*; import lombok.*;

@Entity @Table(name="users") @Getter @Setter public class AppUser extends BaseEntity { String name; String email; String password; String phone; String role="OWNER"; boolean active=true; }
