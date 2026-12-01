package com.dineflow.entity;

import jakarta.persistence.*; import java.math.BigDecimal; import java.time.*; import java.util.*; import lombok.*;

@Entity @Table(name="menu_items") @Getter @Setter public class MenuItem extends BaseEntity { Long restaurantId; Long categoryId; String name; String description; BigDecimal price; String imageUrl; String foodType="VEGETARIAN"; String tag; boolean available=true; boolean active=true; }
