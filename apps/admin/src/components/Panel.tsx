import React from "react";

export const Panel = ({
  title,
  description,
  actions,
  children,
}: React.PropsWithChildren<{ title: string; description?: string; actions?: React.ReactNode }>) => {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>{title}</h2>
          {description ? <p>{description}</p> : null}
        </div>
        {actions ? <div className="panel-actions">{actions}</div> : null}
      </div>
      {children}
    </section>
  );
};
