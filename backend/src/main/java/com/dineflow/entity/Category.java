package com.dineflow.entity;

import jakarta.persistence.*; import java.math.BigDecimal; import java.time.*; import java.util.*; import lombok.*;

@Entity @Table(name="categories") @Getter @Setter public class Category extends BaseEntity { Long restaurantId; String name; int displayOrder; boolean active=true; }
