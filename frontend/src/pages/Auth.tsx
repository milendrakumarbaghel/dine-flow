import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  UtensilsCrossed,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api, message } from "../lib/api";
const schema = z.object({
  name: z.string().optional(),
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
type Values = z.infer<typeof schema>;
export default function Auth({ mode }: { mode: "login" | "register" }) {
  const nav = useNavigate();
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!localStorage.getItem("accessToken")) return;
    let active = true;
    api.get("/auth/me").then(({ data }) => {
      if (active) nav(data.role === "ADMIN" ? "/admin" : "/owner", { replace: true });
    }).catch(() => {
      // A stale or unavailable session leaves the sign-in form usable.
    });
    return () => { active = false; };
  }, [nav]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "" },
  });
  async function submit(values: Values) {
    setError("");
    if (
      mode === "register" &&
      (!values.name || values.name.trim().length < 2)
    ) {
      setError("Enter your full name");
      return;
    }
    if (mode === "register" && values.password.length < 8) {
      setError("Use at least 8 characters for your password");
      return;
    }
    try {
      const r = await api.post("/auth/" + mode, values);
      localStorage.setItem("accessToken", r.data.accessToken);
      localStorage.setItem("refreshToken", r.data.refreshToken);
      nav(r.data.user.role === "ADMIN" ? "/admin" : "/owner", {
        replace: true,
      });
    } catch (e) {
      setError(message(e));
    }
  }
  return (
    <main className="auth-shell">
      <div className="auth-panel">
        <Link className="brand" to="/">
          <span className="brand-icon">
            <UtensilsCrossed size={18} />
          </span>
          DineFlow<span className="brand-dot">.</span>
        </Link>
        <div className="auth-content">
          <Link className="back-link" to="/">
            <ArrowLeft size={16} /> Back to home
          </Link>
          <span className="eyebrow">
            WELCOME {mode === "login" ? "BACK" : "TO DINEFLOW"}
          </span>
          <h1>
            {mode === "login"
              ? "Good to see you again."
              : "A better dining experience starts here."}
          </h1>
          <p>
            {mode === "login"
              ? "Sign in to manage your restaurant."
              : "Create an account to bring your menu to life."}
          </p>
          <form onSubmit={handleSubmit(submit)} noValidate>
            {mode === "register" && (
              <label>
                Full name
                <input
                  {...register("name")}
                  autoComplete="name"
                  placeholder="Your name"
                />
              </label>
            )}
            <label>
              Email address
              <input
                {...register("email")}
                type="email"
                autoComplete="email"
                placeholder="you@restaurant.com"
                aria-invalid={!!errors.email}
              />
              {errors.email && (
                <small className="field-error" role="alert">
                  {errors.email.message}
                </small>
              )}
            </label>
            <label>
              Password
              <div className="password-field">
                <input
                  {...register("password")}
                  type={show ? "text" : "password"}
                  autoComplete={
                    mode === "register" ? "new-password" : "current-password"
                  }
                  placeholder="Enter your password"
                  aria-invalid={!!errors.password}
                />
                <button
                  type="button"
                  aria-label={show ? "Hide password" : "Show password"}
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <small className="field-error" role="alert">
                  {errors.password.message}
                </small>
              )}
            </label>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button className="button wide" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <span className="orb" /> Please wait…
                </>
              ) : (
                <>
                  {mode === "login" ? "Sign in" : "Create account"}{" "}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
          <div className="auth-switch">
            {mode === "login" ? (
              <>
                New to DineFlow? <Link to="/register">Create an account</Link>
              </>
            ) : (
              <>
                Already have an account? <Link to="/login">Sign in</Link>
              </>
            )}
          </div>
        </div>
        <span className="auth-footer">
          © {new Date().getFullYear()} DineFlow
        </span>
      </div>
      <div className="auth-visual">
        <div className="auth-visual-inner">
          <span className="eyebrow">THOUGHTFUL TECHNOLOGY</span>
          <h2>
            Good food deserves
            <br />a <em>great experience.</em>
          </h2>
          <div className="auth-plate">
            <div className="plate">
              <div className="plate-inner">
                <span className="leaf leaf-a" />
                <span className="leaf leaf-b" />
                <span className="food food-a" />
                <span className="food food-b" />
                <span className="food food-c" />
              </div>
            </div>
          </div>
          <p>One seamless flow, from the first scan to the final course.</p>
        </div>
      </div>
    </main>
  );
}
