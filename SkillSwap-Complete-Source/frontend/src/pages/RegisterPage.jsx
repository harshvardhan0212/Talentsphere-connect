import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import FormField from "../components/FormField";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  fullName: "",
  email: "",
  password: "",
  college: "",
  branch: "",
  year: "",
};

export default function RegisterPage() {
  const { register, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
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
      await register(form);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      const response = requestError.response?.data;
      setError(
        response?.errors?.join(", ") ||
          response?.message ||
          "Unable to create your account.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <main className="min-h-screen bg-cream px-5 py-10 text-ink">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-xl font-black tracking-tight">
            Skill<span className="text-coral">Swap</span>
          </Link>
          <Link
            to="/login"
            className="text-sm font-bold text-ink/65 hover:text-coral"
          >
            Already a member? Log in
          </Link>
        </div>

        <section className="mt-12 rounded-3xl border border-ink/10 bg-white p-6 shadow-soft sm:p-10">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-coral">
            Join the exchange
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight">
            Create your SkillSwap profile
          </h1>
          <p className="mt-3 text-ink/55">
            Start with the basics. You can add skills and a bio next.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-9 grid gap-5 sm:grid-cols-2"
          >
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2"
              >
                {error}
              </div>
            )}
            <FormField
              label="Full name"
              name="fullName"
              required
              value={form.fullName}
              onChange={handleChange}
              placeholder="Aarav Sharma"
            />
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
              autoComplete="new-password"
              required
              minLength="8"
              value={form.password}
              onChange={handleChange}
              placeholder="At least 8 characters"
            />
            <FormField
              label="College"
              name="college"
              value={form.college}
              onChange={handleChange}
              placeholder="Your college"
            />
            <FormField
              label="Branch"
              name="branch"
              value={form.branch}
              onChange={handleChange}
              placeholder="Computer Science"
            />
            <FormField
              label="Year"
              name="year"
              as="select"
              value={form.year}
              onChange={handleChange}
            >
              <option value="">Select year</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((year) => (
                <option key={year} value={year}>
                  Year {year}
                </option>
              ))}
            </FormField>
            <button
              type="submit"
              disabled={submitting}
              className="mt-2 rounded-xl bg-ink px-5 py-3.5 font-bold text-white transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
            >
              {submitting ? "Creating account..." : "Create account"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
