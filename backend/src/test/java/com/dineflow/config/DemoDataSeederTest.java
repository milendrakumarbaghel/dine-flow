package com.dineflow.config;

import com.dineflow.repository.CategoryRepo;
import com.dineflow.repository.MenuRepo;
import com.dineflow.repository.OrderRepo;
import com.dineflow.repository.RestaurantRepo;
import com.dineflow.repository.TableRepo;
import com.dineflow.repository.UserRepo;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:demo-seed;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "spring.flyway.enabled=false",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "dineflow.demo.seed=true",
    "dineflow.demo.password=local-demo-password-123"
})
@AutoConfigureMockMvc
class DemoDataSeederTest {
  @Autowired DemoDataSeeder seeder;
  @Autowired MockMvc mvc;
  @Autowired UserRepo users;
  @Autowired RestaurantRepo restaurants;
  @Autowired CategoryRepo categories;
  @Autowired MenuRepo menu;
  @Autowired TableRepo tables;
  @Autowired OrderRepo orders;

  @Test
  void createsVisibleDemoDataWithoutDuplicates() throws Exception {
    assertEquals(1, users.count());
    assertEquals(1, restaurants.count());
    assertEquals(3, categories.count());
    assertEquals(7, menu.count());
    assertEquals(4, tables.count());
    assertEquals(3, orders.count());
    mvc.perform(get("/api/public/menu/demo-bistro"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.items.length()").value(7));

    seeder.run(null);
    assertEquals(1, users.count());
    assertEquals(1, restaurants.count());
    assertEquals(3, categories.count());
    assertEquals(7, menu.count());
    assertEquals(4, tables.count());
    assertEquals(3, orders.count());
  }
}
