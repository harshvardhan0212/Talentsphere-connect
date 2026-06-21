import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import FormField from "../components/FormField";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(form);
      navigate(location.state?.from?.pathname || "/dashboard", {
        replace: true,
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to log in. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <main className="grid min-h-screen bg-cream lg:grid-cols-[1.05fr_0.95fr]">
      <section className="hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="text-2xl font-black tracking-tight">
          Skill<span className="text-coral">Swap</span>
        </Link>
        <div className="max-w-xl">
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.25em] text-mint">
            Learn together
          </p>
          <h1 className="text-6xl font-black leading-[0.95] tracking-tight">
            Your next skill is already on campus.
          </h1>
          <p className="mt-7 max-w-md text-lg leading-8 text-white/65">
            Trade what you know for what you want to learn. No awkward cold
            messages, just useful exchanges.
          </p>
        </div>
        <p className="text-sm text-white/40">Built for curious students.</p>
      </section>

      <section className="grid place-items-center px-5 py-12">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-12 block text-xl font-black tracking-tight lg:hidden"
          >
            Skill<span className="text-coral">Swap</span>
          </Link>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-coral">
            Welcome back
          </p>
          <h2 className="mt-3 text-4xl font-black tracking-tight">
            Log in to your account
          </h2>
          <p className="mt-3 text-ink/55">
            Pick up where your learning left off.
          </p>

          <form onSubmit={handleSubmit} className="mt-9 space-y-5">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}
            <FormField
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="you@college.edu"
            />
            <FormField
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={form.password}
              onChange={handleChange}
              placeholder="At least 8 characters"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-coral px-5 py-3.5 font-bold text-white transition hover:bg-coral/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Logging in..." : "Log in"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-ink/55">
            New to SkillSwap?{" "}
            <Link to="/register" className="font-bold text-ink hover:text-coral">
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
