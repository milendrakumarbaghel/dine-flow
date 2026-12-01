import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, LogOut, UtensilsCrossed } from "lucide-react";
import { api, type Restaurant } from "../lib/api";
type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  active: boolean;
};
export default function Admin() {
  const nav = useNavigate();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => (await api.get("/admin/stats")).data,
  });
  const { data: restaurants = [] } = useQuery<Restaurant[]>({
    queryKey: ["admin-restaurants"],
    queryFn: async () => (await api.get("/admin/restaurants")).data,
  });
  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["admin-users"],
    queryFn: async () => (await api.get("/admin/users")).data,
  });
  async function toggle(
    kind: "restaurants" | "users",
    id: number,
    active: boolean,
  ) {
    await api.patch(`/admin/${kind}/${id}/active`, null, {
      params: { active },
    });
    qc.invalidateQueries();
  }
  function logout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    nav("/login", { replace: true });
  }
  return (
    <main className="admin-page">
      <header>
        <Link className="brand" to="/">
          <span className="brand-icon">
            <UtensilsCrossed size={18} />
          </span>
          DineFlow<span className="brand-dot">.</span>
        </Link>
        <button className="outline-button" onClick={logout}>
          <LogOut size={16} /> Log out
        </button>
      </header>
      <section>
        <span className="eyebrow">PLATFORM ADMINISTRATION</span>
        <h1>
          Overview<span className="brand-dot">.</span>
        </h1>
        <div className="stats-grid">
          <div className="stat-card">
            <span>Restaurants</span>
            <strong>{stats?.restaurants ?? "—"}</strong>
          </div>
          <div className="stat-card">
            <span>Accounts</span>
            <strong>{stats?.users ?? "—"}</strong>
          </div>
        </div>
      </section>
      <section className="owner-section">
        <div className="section-row">
          <h2>Restaurants</h2>
          <label className="search-box">
            <Search size={17} />
            <input
              aria-label="Search restaurants"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search restaurants"
            />
          </label>
        </div>
        <div className="simple-list">
          {restaurants
            .filter((r) => r.name.toLowerCase().includes(search.toLowerCase()))
            .map((r) => (
              <div key={r.id}>
                <strong>{r.name}</strong>
                <span>/{r.slug}</span>
                <span>{r.active ? "Active" : "Suspended"}</span>
                <button
                  className="outline-button"
                  onClick={() => toggle("restaurants", r.id, !r.active)}
                >
                  {r.active ? "Suspend" : "Activate"}
                </button>
              </div>
            ))}
        </div>
      </section>
      <section className="owner-section">
        <h2>Owner accounts</h2>
        <div className="simple-list">
          {users.map((u) => (
            <div key={u.id}>
              <strong>{u.name}</strong>
              <span>{u.email}</span>
              <span>{u.role}</span>
              <button
                className="outline-button"
                onClick={() => toggle("users", u.id, !u.active)}
              >
                {u.active ? "Deactivate" : "Activate"}
              </button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
