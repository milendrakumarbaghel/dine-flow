package com.dineflow.repository;
import com.dineflow.entity.OrderItem;

import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface OrderItemRepo extends JpaRepository<OrderItem,Long>{List<OrderItem> findByOrderId(Long id);}
