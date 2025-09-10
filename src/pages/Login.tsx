import React, { useState } from "react";
import { tokenStore } from "../stores/tokenStore";
import {
  hasMinLength,
  isNotEmpty,
  isValidEmail,
} from "../utils/helperFunctions";

export const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );
  const [loading, setLoading] = useState(false);

  const validateLogin = (email: string, password: string) => {
    const errors: { email?: string; password?: string } = {};

    if (!isNotEmpty(email)) errors.email = "Email is required";
    else if (!isValidEmail(email)) errors.email = "Invalid email";

    if (!isNotEmpty(password)) errors.password = "Password is required";
    else if (!hasMinLength(password, 6))
      errors.password = "Password must be at least 6 chars";

    return errors;
  };

  const submit = async (ev?: React.FormEvent) => {
    ev?.preventDefault();
    const validationErrors = validateLogin(email, password);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    tokenStore.setToken("dummy-token-123");
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center h-screen px-4">
      <form
        onSubmit={submit}
        className="w-full max-w-md bg-white dark:bg-slate-800 p-6 rounded shadow"
      >
        <h1 className="text-2xl font-semibold mb-4">Sign in</h1>

        <label className="block mb-2">
          <span className="text-sm">Email</span>
          <input
            id="email"
            aria-label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`mt-1 block w-full rounded-md p-3 border ${
              errors.email ? "border-red-500" : "border-slate-300"
            } bg-transparent`}
          />
          {errors.email && (
            <div className="text-xs text-red-500 mt-1">{errors.email}</div>
          )}
        </label>

        <label className="block mb-2">
          <span className="text-sm">Password</span>
          <input
            id="password"
            type="password"
            aria-label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`mt-1 block w-full rounded-md p-3 border ${
              errors.password ? "border-red-500" : "border-slate-300"
            } bg-transparent`}
          />
          {errors.password && (
            <div className="text-xs text-red-500 mt-1">{errors.password}</div>
          )}
        </label>

        <button
          aria-label="sign-in"
          disabled={loading}
          className="mt-4 w-full bg-indigo-600 text-white p-3 rounded-md"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
};
