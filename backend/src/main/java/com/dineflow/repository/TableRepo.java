package com.dineflow.repository;
import com.dineflow.entity.DiningTable;

import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface TableRepo extends JpaRepository<DiningTable,Long>{boolean existsByRestaurantIdAndTableNumberIgnoreCase(Long id,String number);List<DiningTable> findByRestaurantId(Long id); Optional<DiningTable> findByPublicIdentifierAndActiveTrue(UUID id); Optional<DiningTable> findByIdAndRestaurantId(Long id,Long restaurantId);}
