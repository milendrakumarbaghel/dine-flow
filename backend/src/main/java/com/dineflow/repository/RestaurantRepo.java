package com.dineflow.repository;
import com.dineflow.entity.Restaurant;

import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface RestaurantRepo extends JpaRepository<Restaurant,Long>{Optional<Restaurant> findBySlugAndActiveTrue(String slug); List<Restaurant> findByOwnerId(Long ownerId); Optional<Restaurant> findByIdAndOwnerId(Long id,Long ownerId); boolean existsBySlug(String slug);}
