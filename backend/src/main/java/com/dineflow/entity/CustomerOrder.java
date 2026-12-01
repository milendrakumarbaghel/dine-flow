package com.dineflow.entity;

import jakarta.persistence.*; import java.math.BigDecimal; import java.time.*; import java.util.*; import lombok.*;

@Entity @Table(name="orders") @Getter @Setter public class CustomerOrder extends BaseEntity { Long restaurantId; Long tableId; String orderNumber; UUID trackingToken; UUID idempotencyKey; String customerName; String customerPhone; String orderType; String status="NEW"; BigDecimal subtotal; BigDecimal taxAmount=BigDecimal.ZERO; BigDecimal totalAmount; String specialInstructions; }
