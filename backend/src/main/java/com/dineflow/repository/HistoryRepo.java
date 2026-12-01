package com.dineflow.repository;
import com.dineflow.entity.OrderStatusHistory;

import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface HistoryRepo extends JpaRepository<OrderStatusHistory,Long>{List<OrderStatusHistory> findByOrderIdOrderByCreatedAtAsc(Long id);}
