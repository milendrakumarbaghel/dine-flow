package com.dineflow.repository;
import com.dineflow.entity.RefreshToken;

import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface RefreshRepo extends JpaRepository<RefreshToken,Long>{Optional<RefreshToken> findByTokenHashAndRevokedFalse(String hash);}
