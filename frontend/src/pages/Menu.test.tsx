// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { AxiosResponse } from "axios";
import { expect, it, vi } from "vitest";
import { api } from "../lib/api";
import { useCart } from "../store/cart";
import Menu from "./Menu";

it("renders a public menu when the cart has no entry for its restaurant", async () => {
  useCart.setState({ carts: {} });
  const get = vi.spyOn(api, "get").mockResolvedValue({
    data: {
      restaurant: {
        id: 1,
        name: "Demo Bistro",
        slug: "demo-bistro",
        description: "",
        open: true,
      },
      categories: [{ id: 1, name: "Starters", displayOrder: 1 }],
      items: [{
        id: 1,
        restaurantId: 1,
        categoryId: 1,
        name: "Tomato Soup",
        description: "Fresh tomato soup",
        price: 149,
        imageUrl: "",
        foodType: "VEGETARIAN",
        tag: "",
        available: true,
      }],
      tableNumber: "",
    },
  } as AxiosResponse);
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  try {
    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={["/m/demo-bistro"]}>
            <Routes>
              <Route path="/m/:slug" element={<Menu />} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>,
      );
    });
    await vi.waitFor(() => expect(container.textContent).toContain("Tomato Soup"));
    expect(container.textContent).toContain("Demo Bistro");
  } finally {
    await act(async () => root.unmount());
    container.remove();
    get.mockRestore();
    queryClient.clear();
  }
});
