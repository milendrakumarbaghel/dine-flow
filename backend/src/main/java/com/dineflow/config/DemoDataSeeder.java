package com.dineflow.config;

import com.dineflow.entity.AppUser;
import com.dineflow.entity.Category;
import com.dineflow.entity.CustomerOrder;
import com.dineflow.entity.DiningTable;
import com.dineflow.entity.MenuItem;
import com.dineflow.entity.OrderItem;
import com.dineflow.entity.OrderStatusHistory;
import com.dineflow.entity.Restaurant;
import com.dineflow.repository.CategoryRepo;
import com.dineflow.repository.HistoryRepo;
import com.dineflow.repository.MenuRepo;
import com.dineflow.repository.OrderItemRepo;
import com.dineflow.repository.OrderRepo;
import com.dineflow.repository.RestaurantRepo;
import com.dineflow.repository.TableRepo;
import com.dineflow.repository.UserRepo;
import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

@Component
@ConditionalOnProperty(name = "dineflow.demo.seed", havingValue = "true")
public class DemoDataSeeder implements ApplicationRunner {
  private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);
  private static final String EMAIL = "demo@dineflow.local";
  private static final String SLUG = "demo-bistro";

  private final UserRepo users;
  private final RestaurantRepo restaurants;
  private final CategoryRepo categories;
  private final MenuRepo menu;
  private final TableRepo tables;
  private final OrderRepo orders;
  private final OrderItemRepo orderItems;
  private final HistoryRepo history;
  private final PasswordEncoder passwordEncoder;
  private final TransactionTemplate transaction;
  private final String password;

  public DemoDataSeeder(UserRepo users, RestaurantRepo restaurants, CategoryRepo categories,
      MenuRepo menu, TableRepo tables, OrderRepo orders, OrderItemRepo orderItems,
      HistoryRepo history, PasswordEncoder passwordEncoder, TransactionTemplate transaction,
      @Value("${dineflow.demo.password:}") String password) {
    this.users = users;
    this.restaurants = restaurants;
    this.categories = categories;
    this.menu = menu;
    this.tables = tables;
    this.orders = orders;
    this.orderItems = orderItems;
    this.history = history;
    this.passwordEncoder = passwordEncoder;
    this.transaction = transaction;
    this.password = password;
  }

  @Override
  public void run(ApplicationArguments args) {
    if (password.length() < 12) {
      throw new IllegalStateException("Set DINEFLOW_DEMO_PASSWORD to at least 12 characters before seeding");
    }
    transaction.executeWithoutResult(status -> seed());
    log.info("Demo data is ready: restaurant slug {}", SLUG);
  }

  private void seed() {
    AppUser owner = users.findByEmailIgnoreCase(EMAIL).orElseGet(() -> {
      AppUser user = new AppUser();
      user.setName("Demo Owner");
      user.setEmail(EMAIL);
      user.setPassword(passwordEncoder.encode(password));
      return users.save(user);
    });
    if (!"OWNER".equals(owner.getRole())) {
      throw new IllegalStateException("Demo email is already used by a non-owner account");
    }

    Restaurant restaurant = restaurants.findBySlugAndActiveTrue(SLUG).orElseGet(() -> {
      Restaurant value = new Restaurant();
      value.setOwnerId(owner.getId());
      value.setName("Demo Bistro");
      value.setSlug(SLUG);
      value.setDescription("A sample restaurant for exploring DineFlow.");
      value.setAddress("12 Market Lane, Demo City");
      value.setEmail(EMAIL);
      value.setOpeningTime(LocalTime.of(9, 0));
      value.setClosingTime(LocalTime.of(22, 0));
      return restaurants.save(value);
    });
    if (!restaurant.getOwnerId().equals(owner.getId())) {
      throw new IllegalStateException("Demo slug is already owned by another account");
    }

    Map<String, Category> existingCategories = categories
        .findByRestaurantIdAndActiveTrueOrderByDisplayOrderAsc(restaurant.getId()).stream()
        .collect(Collectors.toMap(Category::getName, Function.identity()));
    Category starters = category(restaurant, existingCategories, "Starters", 1);
    Category mains = category(restaurant, existingCategories, "Mains", 2);
    Category drinks = category(restaurant, existingCategories, "Drinks", 3);

    Map<String, MenuItem> existingMenu = menu.findByRestaurantIdAndActiveTrue(restaurant.getId())
        .stream().collect(Collectors.toMap(MenuItem::getName, Function.identity(), (a, b) -> a));
    MenuItem soup = dish(restaurant, starters, existingMenu, "Tomato Soup", "149.00",
        "Slow-cooked tomato soup with herbs", "VEGETARIAN", null);
    dish(restaurant, starters, existingMenu, "Crispy Paneer Bites", "249.00",
        "Spiced paneer with a mint dip", "VEGETARIAN", "POPULAR");
    MenuItem bowl = dish(restaurant, mains, existingMenu, "Grilled Chicken Bowl", "389.00",
        "Grilled chicken, rice and vegetables", "NON_VEGETARIAN", null);
    MenuItem pizza = dish(restaurant, mains, existingMenu, "Margherita Pizza", "429.00",
        "Tomato, basil and mozzarella", "VEGETARIAN", "POPULAR");
    dish(restaurant, mains, existingMenu, "Veggie Burger", "299.00",
        "Vegetable patty with crisp lettuce", "VEGETARIAN", null);
    MenuItem lassi = dish(restaurant, drinks, existingMenu, "Mango Lassi", "129.00",
        "Chilled mango and yogurt", "VEGETARIAN", null);
    dish(restaurant, drinks, existingMenu, "Cold Coffee", "159.00",
        "Iced coffee with milk", "VEGETARIAN", null);

    Map<String, DiningTable> existingTables = tables.findByRestaurantId(restaurant.getId()).stream()
        .collect(Collectors.toMap(DiningTable::getTableNumber, Function.identity()));
    DiningTable table1 = table(restaurant, existingTables, "01");
    DiningTable table2 = table(restaurant, existingTables, "02");
    table(restaurant, existingTables, "03");
    table(restaurant, existingTables, "04");

    List<String> existingNumbers = orders.findByRestaurantIdOrderByCreatedAtDesc(restaurant.getId())
        .stream().map(CustomerOrder::getOrderNumber).toList();
    order(restaurant, owner, table1, existingNumbers, "DF-DEMO-001", "Avery Guest",
        "DINE_IN", "NEW", new Line(pizza, 1), new Line(lassi, 2));
    order(restaurant, owner, table2, existingNumbers, "DF-DEMO-002", "Sam Guest",
        "DINE_IN", "PREPARING", new Line(bowl, 2), new Line(soup, 1));
    order(restaurant, owner, null, existingNumbers, "DF-DEMO-003", "Taylor Guest",
        "TAKEAWAY", "COMPLETED", new Line(pizza, 1), new Line(lassi, 1));
  }

  private Category category(Restaurant restaurant, Map<String, Category> existing,
      String name, int displayOrder) {
    if (existing.containsKey(name)) return existing.get(name);
    Category value = new Category();
    value.setRestaurantId(restaurant.getId());
    value.setName(name);
    value.setDisplayOrder(displayOrder);
    return categories.save(value);
  }

  private MenuItem dish(Restaurant restaurant, Category category, Map<String, MenuItem> existing,
      String name, String price, String description, String foodType, String tag) {
    if (existing.containsKey(name)) return existing.get(name);
    MenuItem value = new MenuItem();
    value.setRestaurantId(restaurant.getId());
    value.setCategoryId(category.getId());
    value.setName(name);
    value.setPrice(new BigDecimal(price));
    value.setDescription(description);
    value.setFoodType(foodType);
    value.setTag(tag);
    return menu.save(value);
  }

  private DiningTable table(Restaurant restaurant, Map<String, DiningTable> existing, String number) {
    if (existing.containsKey(number)) return existing.get(number);
    DiningTable value = new DiningTable();
    value.setRestaurantId(restaurant.getId());
    value.setTableNumber(number);
    value.setPublicIdentifier(UUID.randomUUID());
    return tables.save(value);
  }

  private void order(Restaurant restaurant, AppUser owner, DiningTable table,
      List<String> existingNumbers, String number, String customer, String type, String status,
      Line... lines) {
    if (existingNumbers.contains(number)) return;
    BigDecimal subtotal = Arrays.stream(lines)
        .map(line -> line.item().getPrice().multiply(BigDecimal.valueOf(line.quantity())))
        .reduce(BigDecimal.ZERO, BigDecimal::add);
    CustomerOrder value = new CustomerOrder();
    value.setRestaurantId(restaurant.getId());
    value.setTableId(table == null ? null : table.getId());
    value.setOrderNumber(number);
    value.setTrackingToken(UUID.randomUUID());
    value.setIdempotencyKey(UUID.randomUUID());
    value.setCustomerName(customer);
    value.setOrderType(type);
    value.setStatus(status);
    value.setSubtotal(subtotal);
    value.setTotalAmount(subtotal);
    orders.save(value);

    for (Line line : lines) {
      OrderItem item = new OrderItem();
      item.setOrderId(value.getId());
      item.setMenuItemId(line.item().getId());
      item.setItemName(line.item().getName());
      item.setUnitPrice(line.item().getPrice());
      item.setQuantity(line.quantity());
      item.setTotalPrice(line.item().getPrice().multiply(BigDecimal.valueOf(line.quantity())));
      orderItems.save(item);
    }
    String previous = null;
    for (String step : "NEW,ACCEPTED,PREPARING,READY,COMPLETED".split(",")) {
      OrderStatusHistory entry = new OrderStatusHistory();
      entry.setOrderId(value.getId());
      entry.setPreviousStatus(previous);
      entry.setNewStatus(step);
      if (previous != null) entry.setChangedBy(owner.getId());
      history.save(entry);
      if (step.equals(status)) break;
      previous = step;
    }
  }

  private record Line(MenuItem item, int quantity) {}
}
