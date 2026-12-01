package com.dineflow.repository;
import com.dineflow.entity.Category;

import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface CategoryRepo extends JpaRepository<Category,Long>{boolean existsByRestaurantIdAndNameIgnoreCaseAndActiveTrue(Long id,String name);List<Category> findByRestaurantIdAndActiveTrueOrderByDisplayOrderAsc(Long id); Optional<Category> findByIdAndRestaurantId(Long id,Long restaurantId);}
