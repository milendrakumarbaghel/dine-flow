package com.dineflow.entity;

import jakarta.persistence.*; import java.math.BigDecimal; import java.time.*; import java.util.*; import lombok.*;

@Entity @Table(name="order_status_history") @Getter @Setter public class OrderStatusHistory extends BaseEntity { Long orderId; String previousStatus; String newStatus; Long changedBy; }
