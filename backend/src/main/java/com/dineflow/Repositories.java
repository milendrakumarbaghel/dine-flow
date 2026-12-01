package com.dineflow;
import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
interface UserRepo extends JpaRepository<AppUser,Long>{Optional<AppUser> findByEmailIgnoreCase(String email);}
interface RestaurantRepo extends JpaRepository<Restaurant,Long>{Optional<Restaurant> findBySlugAndActiveTrue(String slug); List<Restaurant> findByOwnerId(Long ownerId); Optional<Restaurant> findByIdAndOwnerId(Long id,Long ownerId); boolean existsBySlug(String slug);}
interface CategoryRepo extends JpaRepository<Category,Long>{boolean existsByRestaurantIdAndNameIgnoreCaseAndActiveTrue(Long id,String name);List<Category> findByRestaurantIdAndActiveTrueOrderByDisplayOrderAsc(Long id); Optional<Category> findByIdAndRestaurantId(Long id,Long restaurantId);}
interface MenuRepo extends JpaRepository<MenuItem,Long>{List<MenuItem> findByRestaurantIdAndActiveTrue(Long id); Optional<MenuItem> findByIdAndRestaurantId(Long id,Long restaurantId); long countByCategoryIdAndActiveTrue(Long id);}
interface TableRepo extends JpaRepository<DiningTable,Long>{boolean existsByRestaurantIdAndTableNumberIgnoreCase(Long id,String number);List<DiningTable> findByRestaurantId(Long id); Optional<DiningTable> findByPublicIdentifierAndActiveTrue(UUID id); Optional<DiningTable> findByIdAndRestaurantId(Long id,Long restaurantId);}
interface OrderRepo extends JpaRepository<CustomerOrder,Long>{List<CustomerOrder> findByRestaurantIdOrderByCreatedAtDesc(Long id); Optional<CustomerOrder> findByTrackingToken(UUID token); Optional<CustomerOrder> findByIdempotencyKey(UUID key);}
interface OrderItemRepo extends JpaRepository<OrderItem,Long>{List<OrderItem> findByOrderId(Long id);}
interface HistoryRepo extends JpaRepository<OrderStatusHistory,Long>{List<OrderStatusHistory> findByOrderIdOrderByCreatedAtAsc(Long id);}
interface RefreshRepo extends JpaRepository<RefreshToken,Long>{Optional<RefreshToken> findByTokenHashAndRevokedFalse(String hash);}
