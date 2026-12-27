"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Lock, User, AlertCircle, ArrowLeft, Loader2, Eye, EyeOff, Check, KeyRound } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("KITHUKRISHNA");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [filled, setFilled] = useState(false);

  const handleQuickFill = () => {
    setUsername("admin");
    setPassword("KITHUKRISHNA");
    setFilled(true);
    setTimeout(() => setFilled(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      router.push("/admin");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 sm:px-6">
      <div className="w-full max-w-md py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-ink-3 hover:text-ink mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portfolio</span>
        </Link>

        <div className="surface rounded-panel p-6 sm:p-8">
          {/* Header */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="tile mb-4 text-ink-2">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-medium leading-8">
              Admin Portal
            </h1>
            <p className="text-[13px] leading-5 text-ink-3 mt-1">
              Sign in to manage portfolio content and inquiries
            </p>
          </div>

          {/* Credentials Display Box */}
          <div className="mb-6 p-4 rounded-lg bg-layer-2 space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[13px] leading-5 font-medium text-accent">
                <KeyRound className="w-3.5 h-3.5" />
                Login Credentials
              </span>
              <button
                type="button"
                onClick={handleQuickFill}
                className="btn btn-primary"
              >
                {filled ? <Check className="w-3 h-3" /> : null}
                <span>{filled ? "Filled!" : "Auto-Fill"}</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[13px] leading-5 pt-1">
              <div>
                <span className="text-[13px] leading-5 text-ink-3 block">Admin ID</span>
                <span className="font-mono font-medium text-ink text-[13px] leading-5">admin</span>
              </div>
              <div>
                <span className="text-[13px] leading-5 text-ink-3 block">Password</span>
                <span className="font-mono font-medium text-accent text-[13px] leading-5">KITHUKRISHNA</span>
              </div>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-danger/10 text-danger text-[13px] leading-5 mb-6">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[13px] leading-5 text-ink-2 mb-1.5">
                Admin ID / Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink-3">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="field !pl-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-[13px] leading-5 text-ink-2 mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink-3">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="KITHUKRISHNA"
                  className="field !pl-10 !pr-11 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-ink-3 hover:text-ink transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In as Admin</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
