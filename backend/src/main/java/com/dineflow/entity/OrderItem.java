package com.dineflow.entity;

import jakarta.persistence.*; import java.math.BigDecimal; import java.time.*; import java.util.*; import lombok.*;

@Entity @Table(name="order_items") @Getter @Setter public class OrderItem extends BaseEntity { Long orderId; Long menuItemId; String itemName; BigDecimal unitPrice; int quantity; BigDecimal totalPrice; }
