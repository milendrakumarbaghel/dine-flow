package com.dineflow.security;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:security;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "spring.flyway.enabled=false",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "dineflow.jwt-secret=test-secret-for-security-responses"
})
@AutoConfigureMockMvc
class SecurityResponseTest {
  @Autowired MockMvc mvc;

  @Test
  void missingTokenReturnsUnauthorized() throws Exception {
    mvc.perform(get("/api/owner/restaurants"))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void invalidTokenReturnsUnauthorized() throws Exception {
    mvc.perform(get("/api/owner/restaurants").header("Authorization", "Bearer invalid-token"))
        .andExpect(status().isUnauthorized());
  }

  @Test
  @WithMockUser(roles = "ADMIN")
  void nonOwnerStillReturnsForbidden() throws Exception {
    mvc.perform(get("/api/owner/restaurants"))
        .andExpect(status().isForbidden());
  }
}
