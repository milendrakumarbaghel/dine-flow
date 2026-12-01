// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { useCart } from "./cart";
import type { Dish } from "../lib/api";
const dish: Dish = {
  id: 1,
  restaurantId: 1,
  categoryId: 1,
  name: "Bowl",
  description: "",
  price: 349,
  imageUrl: "",
  foodType: "VEGETARIAN",
  tag: "",
  available: true,
};
beforeEach(() => useCart.setState({ carts: {} }));
describe("restaurant cart", () => {
  it("keeps separate restaurant baskets and changes quantity", () => {
    useCart.getState().add("bistro", dish);
    useCart.getState().add("bistro", dish);
    useCart.getState().add("cafe", { ...dish, id: 2, restaurantId: 2 });
    expect(useCart.getState().carts.bistro[0].quantity).toBe(2);
    useCart.getState().sync("bistro", [{ ...dish, price: 400 }]);
    expect(useCart.getState().carts.bistro[0].dish.price).toBe(400);
    expect(useCart.getState().carts.cafe[0].quantity).toBe(1);
    useCart.getState().change("bistro", 1, -1);
    expect(useCart.getState().carts.bistro[0].quantity).toBe(1);
    useCart.getState().clear("bistro");
    expect(useCart.getState().carts.bistro).toEqual([]);
    expect(useCart.getState().carts.cafe).toHaveLength(1);
  });
});
