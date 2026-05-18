import React from "react";

export const FormField = ({
  label,
  children,
}: React.PropsWithChildren<{ label: string }>) => (
  <label className="form-field">
    <span>{label}</span>
    {children}
  </label>
);
