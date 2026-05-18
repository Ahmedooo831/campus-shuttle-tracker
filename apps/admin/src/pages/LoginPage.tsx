import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { useAdminAuth } from "../context/AdminAuthContext";

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login, status } = useAdminAuth();
  const [email, setEmail] = useState("admin@campusshuttle.dev");
  const [password, setPassword] = useState("Admin123!");
  const [loading, setLoading] = useState(false);

  if (status === "authenticated") {
    navigate("/");
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      setLoading(true);
      await login(email, password);
      navigate("/");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">
      <form className="login-card" onSubmit={submit}>
        <div>
          <h1>Campus Shuttle Tracker</h1>
          <p>Secure operations console for routes, buses, drivers, and live analytics.</p>
        </div>
        <label className="form-field">
          <span>Email</span>
          <input onChange={(event) => setEmail(event.target.value)} value={email} />
        </label>
        <label className="form-field">
          <span>Password</span>
          <input onChange={(event) => setPassword(event.target.value)} type="password" value={password} />
        </label>
        <button className="button" disabled={loading} type="submit">
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
};
