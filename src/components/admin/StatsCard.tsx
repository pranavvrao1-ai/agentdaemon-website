"use client";

import type { ReactNode } from "react";

type StatsCardProps = {
  label: string;
  value: number | string;
  icon?: ReactNode;
  alert?: boolean;
};

export function StatsCard({ label, value, icon, alert = false }: StatsCardProps) {
  return (
    <div className={`stat-card ${alert ? "stat-card--alert" : ""}`}>
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        {icon && (
          <div className="stat-card__icon" aria-hidden="true">
            {icon}
          </div>
        )}
      </div>
      <div className="stat-card__value">{value}</div>
    </div>
  );
}
