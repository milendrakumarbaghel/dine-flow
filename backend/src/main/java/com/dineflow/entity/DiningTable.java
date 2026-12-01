package com.dineflow.entity;

import jakarta.persistence.*; import java.math.BigDecimal; import java.time.*; import java.util.*; import lombok.*;

@Entity @Table(name="restaurant_tables") @Getter @Setter public class DiningTable extends BaseEntity { Long restaurantId; String tableNumber; UUID publicIdentifier; boolean active=true; }
