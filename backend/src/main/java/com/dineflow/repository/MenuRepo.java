package com.dineflow.repository;
import com.dineflow.entity.MenuItem;

import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface MenuRepo extends JpaRepository<MenuItem,Long>{List<MenuItem> findByRestaurantIdAndActiveTrue(Long id); Optional<MenuItem> findByIdAndRestaurantId(Long id,Long restaurantId); long countByCategoryIdAndActiveTrue(Long id);}
