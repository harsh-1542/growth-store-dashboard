import React from "react";
import { inrFormatter, numberFormatter } from "../utils/analytics.js";

const CARD_META = {
  "Paid revenue": {
    trend: "+12.8%",
    points: "2,18 14,15 26,16 38,10 50,7 62,2",
    icon: "rupee",
  },
  "Total orders": {
    trend: "+8.4%",
    points: "2,17 14,16 26,12 38,13 50,8 62,3",
    icon: "bag",
  },
  "Paid orders": {
    trend: "+9.1%",
    points: "2,19 14,16 26,14 38,11 50,8 62,4",
    icon: "check",
  },
  "Pending orders": {
    trend: "5 awaiting",
    points: "2,15 14,14 26,16 38,11 50,12 62,9",
    icon: "clock",
  },
};

function MetricIcon({ type }) {
  if (type === "rupee") {
    return (
      <span className="metric-card__icon" aria-hidden="true">
        ₹
      </span>
    );
  }
  if (type === "bag") {
    return (
      <span className="metric-card__icon" aria-hidden="true">
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M5 7h10l1 9H4l1-9Z" />
          <path d="M7.5 7V5.5a2.5 2.5 0 0 1 5 0V7" />
        </svg>
      </span>
    );
  }
  if (type === "check") {
    return (
      <span className="metric-card__icon" aria-hidden="true">
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7">
          <rect x="4" y="3" width="12" height="14" rx="2" />
          <path d="m7.5 10 1.8 1.8 3.5-3.6" />
        </svg>
      </span>
    );
  }
  return (
    <span className="metric-card__icon" aria-hidden="true">
      <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7">
        <circle cx="10" cy="10" r="6.5" />
        <path d="M10 6.5v3.8l2.5 1.5" />
      </svg>
    </span>
  );
}

/**
 * KPI card displaying formatted static metric value, icon badge, trend summary, and sparkline.
 */
export default function MetricCard({ label, value, format }) {
  const formattedValue =
    format === "INR" ? inrFormatter.format(value) : numberFormatter.format(value);
  const meta = CARD_META[label] || {
    trend: "+6.0%",
    points: "2,18 18,14 34,11 50,7 62,3",
    icon: "bag",
  };

  return (
    <article className="metric-card">
      <div className="metric-card__top">
        <div>
          <p className="metric-card__label">{label}</p>
          <p className="metric-card__value">{formattedValue}</p>
        </div>
        <MetricIcon type={meta.icon} />
      </div>

      <div className="metric-card__bottom">
        <div className="metric-card__trend">
          <span className="metric-card__delta">↗ {meta.trend}</span>
          <span className="metric-card__period">23–30 Nov period</span>
        </div>

        <svg
          className="metric-card__sparkline"
          viewBox="0 0 64 22"
          width="64"
          height="22"
          aria-hidden="true"
        >
          <polyline
            fill="none"
            stroke="#146C60"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={meta.points}
          />
        </svg>
      </div>
    </article>
  );
}
