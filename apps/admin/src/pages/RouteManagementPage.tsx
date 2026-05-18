import { parseLatLngArray, validateRoute, type RouteModel } from "@campus-shuttle/domain";
import React, { useState } from "react";
import toast from "react-hot-toast";

import { FormField } from "../components/FormField";
import { Panel } from "../components/Panel";
import { SimpleTable } from "../components/SimpleTable";
import { useDashboardData } from "../context/DashboardDataContext";
import { deleteRoute, upsertRoute } from "../services/adminService";

const emptyForm = {
  id: "",
  name: "",
  code: "",
  description: "",
  color: "#2667FF",
  stationIds: "",
  polyline: "[]",
  estimatedTimes: "{}",
  loop: false,
};

export const RouteManagementPage = () => {
  const { routes } = useDashboardData();
  const [form, setForm] = useState(emptyForm);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const polyline = parseLatLngArray(form.polyline);
    if (!polyline) {
      toast.error("Polyline must be a valid JSON array of { latitude, longitude } points.");
      return;
    }

    const route: RouteModel = {
      id: form.id.trim() || `route-${form.name.toLowerCase().replace(/\s+/g, "-")}`,
      universityId: "uni-main",
      name: form.name,
      code: form.code,
      description: form.description,
      color: form.color,
      stationIds: form.stationIds.split(",").map((item) => item.trim()).filter(Boolean),
      polyline,
      estimatedTimes: JSON.parse(form.estimatedTimes || "{}") as Record<string, number>,
      loop: form.loop,
      isActive: true,
    };

    const errors = validateRoute(route);
    if (errors.length) {
      toast.error(errors[0] ?? "Route validation failed.");
      return;
    }

    await upsertRoute(route);
    toast.success("Route saved.");
    setForm(emptyForm);
  };

  return (
    <div className="page-shell split-layout">
      <Panel description="Create or update route definitions, polyline coordinates, and stop order references." title="Route management">
        <SimpleTable
          headers={["Route", "Code", "Stops", "Loop", "Actions"]}
          rows={routes.map((route) => [
            route.name,
            route.code,
            route.stationIds.length,
            route.loop ? "Yes" : "No",
            <div className="table-actions" key={route.id}>
              <button className="button secondary" onClick={() => setForm({
                id: route.id,
                name: route.name,
                code: route.code,
                description: route.description,
                color: route.color,
                stationIds: route.stationIds.join(", "),
                polyline: JSON.stringify(route.polyline, null, 2),
                estimatedTimes: JSON.stringify(route.estimatedTimes, null, 2),
                loop: route.loop,
              })} type="button">Edit</button>
              <button className="button danger" onClick={() => deleteRoute(route.id).then(() => toast.success("Route deleted."))} type="button">Delete</button>
            </div>,
          ])}
        />
      </Panel>

      <Panel description="Paste polyline JSON and estimated times JSON directly for production route records." title="Route form">
        <form className="form-grid" onSubmit={submit}>
          <FormField label="Route ID"><input onChange={(event) => setForm((current) => ({ ...current, id: event.target.value }))} value={form.id} /></FormField>
          <FormField label="Name"><input onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} value={form.name} /></FormField>
          <FormField label="Code"><input onChange={(event) => setForm((current) => ({ ...current, code: event.target.value }))} value={form.code} /></FormField>
          <FormField label="Color"><input onChange={(event) => setForm((current) => ({ ...current, color: event.target.value }))} value={form.color} /></FormField>
          <FormField label="Description"><textarea onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} rows={3} value={form.description} /></FormField>
          <FormField label="Station IDs (comma separated)"><input onChange={(event) => setForm((current) => ({ ...current, stationIds: event.target.value }))} value={form.stationIds} /></FormField>
          <FormField label="Polyline JSON"><textarea onChange={(event) => setForm((current) => ({ ...current, polyline: event.target.value }))} rows={7} value={form.polyline} /></FormField>
          <FormField label="Estimated times JSON"><textarea onChange={(event) => setForm((current) => ({ ...current, estimatedTimes: event.target.value }))} rows={6} value={form.estimatedTimes} /></FormField>
          <label className="toggle-row"><input checked={form.loop} onChange={(event) => setForm((current) => ({ ...current, loop: event.target.checked }))} type="checkbox" /> Loop route</label>
          <button className="button" type="submit">Save route</button>
        </form>
      </Panel>
    </div>
  );
};
