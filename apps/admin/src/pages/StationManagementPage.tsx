import type { StationModel } from "@campus-shuttle/domain";
import React, { useState } from "react";
import toast from "react-hot-toast";

import { FormField } from "../components/FormField";
import { Panel } from "../components/Panel";
import { SimpleTable } from "../components/SimpleTable";
import { useDashboardData } from "../context/DashboardDataContext";
import { deleteStation, upsertStation } from "../services/adminService";

const emptyStation = {
  id: "",
  routeId: "",
  name: "",
  latitude: "3.0742",
  longitude: "101.4993",
  order: "1",
  etaOffsetMinutes: "0",
  address: "",
};

export const StationManagementPage = () => {
  const { routes, stations } = useDashboardData();
  const [form, setForm] = useState(emptyStation);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const station: StationModel = {
      id: form.id || `station-${form.name.toLowerCase().replace(/\s+/g, "-")}`,
      routeId: form.routeId,
      name: form.name,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      order: Number(form.order),
      etaOffsetMinutes: Number(form.etaOffsetMinutes),
      address: form.address,
    };

    await upsertStation(station);
    toast.success("Station saved.");
    setForm(emptyStation);
  };

  return (
    <div className="page-shell split-layout">
      <Panel description="Route stop inventory and sequencing." title="Station management">
        <SimpleTable
          headers={["Station", "Route", "Order", "ETA", "Actions"]}
          rows={stations.map((station) => [
            station.name,
            routes.find((route) => route.id === station.routeId)?.name ?? station.routeId,
            station.order,
            `${station.etaOffsetMinutes} min`,
            <div className="table-actions" key={station.id}>
              <button className="button secondary" onClick={() => setForm({
                id: station.id,
                routeId: station.routeId,
                name: station.name,
                latitude: String(station.latitude),
                longitude: String(station.longitude),
                order: String(station.order),
                etaOffsetMinutes: String(station.etaOffsetMinutes),
                address: station.address ?? "",
              })} type="button">Edit</button>
              <button className="button danger" onClick={() => deleteStation(station.id).then(() => toast.success("Station deleted."))} type="button">Delete</button>
            </div>,
          ])}
        />
      </Panel>

      <Panel description="Edit stop metadata and route positioning." title="Station form">
        <form className="form-grid" onSubmit={submit}>
          <FormField label="Station ID"><input onChange={(event) => setForm((current) => ({ ...current, id: event.target.value }))} value={form.id} /></FormField>
          <FormField label="Route"><select onChange={(event) => setForm((current) => ({ ...current, routeId: event.target.value }))} value={form.routeId}><option value="">Select route</option>{routes.map((route) => <option key={route.id} value={route.id}>{route.name}</option>)}</select></FormField>
          <FormField label="Station name"><input onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} value={form.name} /></FormField>
          <FormField label="Latitude"><input onChange={(event) => setForm((current) => ({ ...current, latitude: event.target.value }))} value={form.latitude} /></FormField>
          <FormField label="Longitude"><input onChange={(event) => setForm((current) => ({ ...current, longitude: event.target.value }))} value={form.longitude} /></FormField>
          <FormField label="Order"><input onChange={(event) => setForm((current) => ({ ...current, order: event.target.value }))} value={form.order} /></FormField>
          <FormField label="ETA offset"><input onChange={(event) => setForm((current) => ({ ...current, etaOffsetMinutes: event.target.value }))} value={form.etaOffsetMinutes} /></FormField>
          <FormField label="Address"><input onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} value={form.address} /></FormField>
          <button className="button" type="submit">Save station</button>
        </form>
      </Panel>
    </div>
  );
};
