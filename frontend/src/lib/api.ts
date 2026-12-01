import axios from "axios";
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
});
api.interceptors.request.use((c) => {
  const token = localStorage.getItem("accessToken");
  if (token) c.headers.Authorization = `Bearer ${token}`;
  return c;
});
api.interceptors.response.use(
  (r) => r,
  async (e) => {
    const req = e.config;
    if (
      e.response?.status === 401 &&
      !req._retry &&
      localStorage.getItem("refreshToken")
    ) {
      req._retry = true;
      try {
        const r = await axios.post(`${api.defaults.baseURL}/auth/refresh`, {
          refreshToken: localStorage.getItem("refreshToken"),
        });
        localStorage.setItem("accessToken", r.data.accessToken);
        localStorage.setItem("refreshToken", r.data.refreshToken);
        req.headers.Authorization = `Bearer ${r.data.accessToken}`;
        return api(req);
      } catch {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
      }
    }
    return Promise.reject(e);
  },
);
export const message = (e: unknown) =>
  axios.isAxiosError(e) ? e.response?.data?.error || e.message : String(e);
export type Restaurant = {
  id: number;
  name: string;
  slug: string;
  description: string;
  logoUrl: string;
  open: boolean;
  active: boolean;
  address?: string;
  phone?: string;
  email?: string;
  openingTime?: string;
  closingTime?: string;
};
export type Category = { id: number; name: string; displayOrder: number };
export type Dish = {
  id: number;
  restaurantId: number;
  categoryId: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  foodType: string;
  tag: string;
  available: boolean;
};
export type Table = {
  id: number;
  tableNumber: string;
  publicIdentifier: string;
  active: boolean;
};
export type Order = {
  id: number;
  orderNumber: string;
  trackingToken: string;
  customerName: string;
  orderType: string;
  status: string;
  totalAmount: number;
  specialInstructions: string;
  createdAt: string;
};
