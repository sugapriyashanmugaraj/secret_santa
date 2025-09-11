import React, { useState } from "react";
import { tokenStore } from "../stores/tokenStore";
import {
  hasMinLength,
  isNotEmpty,
  isValidEmail,
} from "../utils/helperFunctions";
import { IMAGES } from "../assets";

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
    <div
      className="flex items-center justify-center h-screen w-screen bg-cover bg-center bg-fixed"
      style={{
        backgroundImage: IMAGES.background,
      }}
    >
      <div className="backdrop-blur-lg bg-white/40 dark:bg-slate-900/50 rounded-2xl shadow-xl p-8 w-full max-w-md">
        <h1 className="text-2xl font-semibold mb-6 text-center text-gray-800 dark:text-gray-100">
          Sign in
        </h1>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <label className="block">
            <span className="text-sm text-gray-700 dark:text-gray-300">
              Email
            </span>
            <input
              id="email"
              aria-label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`mt-1 block w-full rounded-lg p-3 border ${
                errors.email
                  ? "border-red-500"
                  : "border-gray-300 dark:border-gray-600"
              } bg-white/30 dark:bg-slate-800/30 backdrop-blur-sm text-gray-900 dark:text-gray-100`}
            />
            {errors.email && (
              <div className="text-xs text-[#b91c1c] mt-1">{errors.email}</div>
            )}
          </label>

          <label className="block">
            <span className="text-sm text-gray-700 dark:text-gray-300">
              Password
            </span>
            <input
              id="password"
              type="password"
              aria-label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`mt-1 block w-full rounded-lg p-3 border ${
                errors.password
                  ? "border-red-500"
                  : "border-gray-300 dark:border-gray-600"
              } bg-white/30 dark:bg-slate-800/30 backdrop-blur-sm text-gray-900 dark:text-gray-100`}
            />
            {errors.password && (
              <div className="text-xs text-[#b91c1c] mt-1">
                {errors.password}
              </div>
            )}
          </label>

          <button
            aria-label="sign-in"
            disabled={loading}
            className="mt-4 w-full bg-[#c03a51] hover:bg-[#a03244] text-white p-3 rounded-xl shadow-md transition-colors duration-300"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
};
