import React from "react";
import { NavLink, Outlet } from "react-router-dom";

import { useAdminAuth } from "../context/AdminAuthContext";

const navItems = [
  { label: "Overview", to: "/" },
  { label: "Live Monitoring", to: "/monitoring" },
  { label: "Route Management", to: "/routes" },
  { label: "Driver Management", to: "/drivers" },
  { label: "Station Management", to: "/stations" },
  { label: "Analytics", to: "/analytics" },
  { label: "Settings", to: "/settings" },
];

export const AdminLayout = () => {
  const { profile, logout } = useAdminAuth();

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <div>
          <div className="brand-block">
            <div className="brand-mark">C</div>
            <div>
              <h1>Campus Shuttle Tracker</h1>
              <p>Admin dashboard</p>
            </div>
          </div>
          <nav className="sidebar-nav">
            {navItems.map((item) => (
              <NavLink key={item.to} className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")} to={item.to}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <p className="sidebar-footnote">{profile?.fullName}</p>
          <button className="button secondary" onClick={() => logout()} type="button">
            Sign out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};
