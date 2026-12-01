package com.dineflow.entity;

import jakarta.persistence.*; import java.math.BigDecimal; import java.time.*; import java.util.*; import lombok.*;

@Entity @Table(name="restaurants") @Getter @Setter public class Restaurant extends BaseEntity { @Column(name="owner_id") Long ownerId; String name; String slug; String description; String logoUrl; String address; String phone; String email; LocalTime openingTime; LocalTime closingTime; boolean open=true; boolean active=true; }
