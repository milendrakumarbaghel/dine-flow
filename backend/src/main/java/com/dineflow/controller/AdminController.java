package com.dineflow.controller;
import com.dineflow.entity.AppUser;
import com.dineflow.entity.Restaurant;
import com.dineflow.repository.RestaurantRepo;
import com.dineflow.repository.UserRepo;
import java.util.*; import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/admin") public class AdminController { final UserRepo users;final RestaurantRepo restaurants;AdminController(UserRepo u,RestaurantRepo r){users=u;restaurants=r;} @GetMapping("/stats") Object stats(){return Map.of("restaurants",restaurants.count(),"users",users.count());} @GetMapping("/restaurants") Object restaurants(){return restaurants.findAll();} @GetMapping("/users") Object users(){return users.findAll().stream().map(u->Map.of("id",u.getId(),"name",u.getName(),"email",u.getEmail(),"role",u.getRole(),"active",u.isActive())).toList();} @PatchMapping("/restaurants/{id}/active") Object restaurant(@PathVariable Long id,@RequestParam boolean active){Restaurant r=restaurants.findById(id).orElseThrow();r.setActive(active);return restaurants.save(r);} @PatchMapping("/users/{id}/active") Object user(@PathVariable Long id,@RequestParam boolean active){AppUser u=users.findById(id).orElseThrow();u.setActive(active);users.save(u);return Map.of("id",u.getId(),"active",u.isActive());} }
