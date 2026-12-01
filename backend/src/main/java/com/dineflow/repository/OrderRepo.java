package com.dineflow.repository;
import com.dineflow.entity.CustomerOrder;

import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface OrderRepo extends JpaRepository<CustomerOrder,Long>{List<CustomerOrder> findByRestaurantIdOrderByCreatedAtDesc(Long id); Optional<CustomerOrder> findByTrackingToken(UUID token); Optional<CustomerOrder> findByIdempotencyKey(UUID key);}
