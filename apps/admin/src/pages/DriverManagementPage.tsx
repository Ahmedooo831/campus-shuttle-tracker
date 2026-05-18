import type { DriverProfile } from "@campus-shuttle/domain";
import React, { useState } from "react";
import toast from "react-hot-toast";

import { FormField } from "../components/FormField";
import { Panel } from "../components/Panel";
import { SimpleTable } from "../components/SimpleTable";
import { useDashboardData } from "../context/DashboardDataContext";
import { deleteDriver, updateBusAssignment, upsertDriver } from "../services/adminService";

const emptyDriver = {
  id: "",
  fullName: "",
  email: "",
  phoneNumber: "",
  licenseNumber: "",
  assignedBusId: "",
  assignedRouteIds: "",
};

export const DriverManagementPage = () => {
  const { buses, drivers } = useDashboardData();
  const [form, setForm] = useState(emptyDriver);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const driver: DriverProfile = {
      id: form.id,
      fullName: form.fullName,
      email: form.email,
      phoneNumber: form.phoneNumber,
      licenseNumber: form.licenseNumber,
      assignedBusId: form.assignedBusId,
      assignedRouteIds: form.assignedRouteIds.split(",").map((item) => item.trim()).filter(Boolean),
      online: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await upsertDriver(driver);
    if (driver.assignedBusId && driver.assignedRouteIds[0]) {
      await updateBusAssignment({ busId: driver.assignedBusId, driverId: driver.id, routeId: driver.assignedRouteIds[0] });
    }
    toast.success("Driver saved.");
    setForm(emptyDriver);
  };

  return (
    <div className="page-shell split-layout">
      <Panel description="Operational driver profiles and route assignments." title="Driver management">
        <SimpleTable
          headers={["Driver", "Bus", "Routes", "Status", "Actions"]}
          rows={drivers.map((driver) => [
            driver.fullName,
            buses.find((bus) => bus.id === driver.assignedBusId)?.label ?? driver.assignedBusId ?? "-",
            driver.assignedRouteIds.join(", "),
            driver.online ? "Online" : "Offline",
            <div className="table-actions" key={driver.id}>
              <button className="button secondary" onClick={() => setForm({
                id: driver.id,
                fullName: driver.fullName,
                email: driver.email,
                phoneNumber: driver.phoneNumber ?? "",
                licenseNumber: driver.licenseNumber,
                assignedBusId: driver.assignedBusId ?? "",
                assignedRouteIds: driver.assignedRouteIds.join(", "),
              })} type="button">Edit</button>
              <button className="button danger" onClick={() => deleteDriver(driver.id).then(() => toast.success("Driver profile deleted."))} type="button">Delete</button>
            </div>,
          ])}
        />
      </Panel>

      <Panel description="This manages Firestore driver profiles. Create matching Firebase Auth users separately for login access." title="Driver form">
        <form className="form-grid" onSubmit={submit}>
          <FormField label="Driver ID"><input onChange={(event) => setForm((current) => ({ ...current, id: event.target.value }))} value={form.id} /></FormField>
          <FormField label="Full name"><input onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))} value={form.fullName} /></FormField>
          <FormField label="Email"><input onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} value={form.email} /></FormField>
          <FormField label="Phone number"><input onChange={(event) => setForm((current) => ({ ...current, phoneNumber: event.target.value }))} value={form.phoneNumber} /></FormField>
          <FormField label="License number"><input onChange={(event) => setForm((current) => ({ ...current, licenseNumber: event.target.value }))} value={form.licenseNumber} /></FormField>
          <FormField label="Assigned bus"><input onChange={(event) => setForm((current) => ({ ...current, assignedBusId: event.target.value }))} value={form.assignedBusId} /></FormField>
          <FormField label="Assigned route IDs"><input onChange={(event) => setForm((current) => ({ ...current, assignedRouteIds: event.target.value }))} value={form.assignedRouteIds} /></FormField>
          <button className="button" type="submit">Save driver</button>
        </form>
      </Panel>
    </div>
  );
};
