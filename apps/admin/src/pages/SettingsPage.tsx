import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { FormField } from "../components/FormField";
import { Panel } from "../components/Panel";
import { useDashboardData } from "../context/DashboardDataContext";
import { saveSettings } from "../services/adminService";

export const SettingsPage = () => {
  const { settings } = useDashboardData();
  const [form, setForm] = useState(settings);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    await saveSettings({
      ...form,
      nearStationRadiusMeters: Number(form.nearStationRadiusMeters),
      routeStartWindowMinutes: Number(form.routeStartWindowMinutes),
    });
    toast.success("Settings saved.");
  };

  return (
    <div className="page-shell narrow-shell">
      <Panel description="Global operational settings shared by the mobile and admin experiences." title="Application settings">
        <form className="form-grid" onSubmit={submit}>
          <FormField label="Brand name"><input onChange={(event) => setForm((current) => ({ ...current, brandName: event.target.value }))} value={form.brandName} /></FormField>
          <FormField label="Support email"><input onChange={(event) => setForm((current) => ({ ...current, supportEmail: event.target.value }))} value={form.supportEmail} /></FormField>
          <FormField label="Approach radius (meters)"><input onChange={(event) => setForm((current) => ({ ...current, nearStationRadiusMeters: Number(event.target.value) }))} value={form.nearStationRadiusMeters} /></FormField>
          <FormField label="Route start window (minutes)"><input onChange={(event) => setForm((current) => ({ ...current, routeStartWindowMinutes: Number(event.target.value) }))} value={form.routeStartWindowMinutes} /></FormField>
          <label className="toggle-row"><input checked={form.enableDarkMode} onChange={(event) => setForm((current) => ({ ...current, enableDarkMode: event.target.checked }))} type="checkbox" /> Enable dark mode in student app</label>
          <button className="button" type="submit">Save settings</button>
        </form>
      </Panel>
    </div>
  );
};
