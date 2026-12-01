package com.dineflow.repository;
import com.dineflow.entity.AppUser;

import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface UserRepo extends JpaRepository<AppUser,Long>{Optional<AppUser> findByEmailIgnoreCase(String email);}
