package com.dineflow.config;
import com.dineflow.entity.AppUser;
import com.dineflow.repository.UserRepo;
import org.springframework.boot.CommandLineRunner; import org.springframework.context.annotation.*; import org.springframework.security.crypto.password.PasswordEncoder;
@Configuration public class AdminBootstrap { @Bean CommandLineRunner adminSeed(UserRepo users,PasswordEncoder encoder){return args->{String email=System.getenv("ADMIN_EMAIL"), password=System.getenv("ADMIN_PASSWORD");if(email!=null&&!email.isBlank()&&password!=null&&password.length()>=12&&users.findByEmailIgnoreCase(email).isEmpty()){AppUser u=new AppUser();u.setName("Platform Admin");u.setEmail(email.toLowerCase());u.setPassword(encoder.encode(password));u.setRole("ADMIN");users.save(u);}};} }
