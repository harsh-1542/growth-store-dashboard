import React, { useMemo, useState } from "react";
import { buildDailySeries, inrFormatter } from "../utils/analytics.js";

const PERIOD_TABS = [
  { id: "all", label: "All 8 days", days: 8 },
  { id: "5d", label: "Last 5 days", days: 5 },
  { id: "3d", label: "Last 3 days", days: 3 },
];

function buildSmoothPath(points) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = ((prev.x + curr.x) / 2).toFixed(1);
    d += ` C ${midX} ${prev.y.toFixed(1)}, ${midX} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }
  return d;
}

/**
 * Dual-series Revenue & Order Analytics card powered by daily transaction aggregations.
 */
export default function RevenueAnalyticsCard({ transactions }) {
  const [periodId, setPeriodId] = useState("all");
  const [activeIndex, setActiveIndex] = useState(null);

  const fullSeries = useMemo(() => buildDailySeries(transactions), [transactions]);

  const series = useMemo(() => {
    const tab = PERIOD_TABS.find((t) => t.id === periodId) || PERIOD_TABS[0];
    return fullSeries.slice(-tab.days);
  }, [fullSeries, periodId]);

  const summary = useMemo(() => {
    const periodRevenue = series.reduce((sum, d) => sum + d.revenue, 0);
    const periodOrders = series.reduce((sum, d) => sum + d.orders, 0);
    const peak = series.reduce(
      (best, d) => (d.revenue > best.revenue ? d : best),
      series[0] || { label: "-", revenue: 0 }
    );
    return { periodRevenue, periodOrders, peak };
  }, [series]);

  const width = 820;
  const height = 220;
  const pad = { top: 18, right: 44, bottom: 32, left: 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxRev = Math.max(5000, ...series.map((d) => d.revenue));
  const revCeiling = Math.ceil(maxRev / 1000) * 1000;
  const maxOrders = Math.max(4, ...series.map((d) => d.orders));
  const ordersCeiling = Math.ceil(maxOrders / 2) * 2;

  const revPoints = series.map((d, idx) => {
    const x =
      series.length === 1
        ? pad.left + plotW / 2
        : pad.left + (idx / (series.length - 1)) * plotW;
    const y = pad.top + plotH - (d.revenue / revCeiling) * plotH;
    return { x, y, ...d };
  });

  const orderPoints = series.map((d, idx) => {
    const x =
      series.length === 1
        ? pad.left + plotW / 2
        : pad.left + (idx / (series.length - 1)) * plotW;
    const y = pad.top + plotH - (d.orders / ordersCeiling) * plotH;
    return { x, y, ...d };
  });

  const revLinePath = buildSmoothPath(revPoints);
  const revAreaPath =
    revPoints.length > 0
      ? `${revLinePath} L ${revPoints[revPoints.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${revPoints[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`
      : "";
  const orderLinePath = buildSmoothPath(orderPoints);

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const inspected =
    activeIndex !== null && series[activeIndex] ? series[activeIndex] : null;

  return (
    <section className="analytics-section" aria-labelledby="analytics-heading">
      <div className="panel-card">
        <div className="analytics-card__header">
          <div>
            <h2 className="panel-card__title" id="analytics-heading">
              Revenue &amp; Order Analytics
            </h2>
            <p className="panel-card__subtitle">
              Compare gross INR order value against transaction volume across reporting days
            </p>
          </div>

          <div className="period-tabs" role="group" aria-label="Analytics time range">
            {PERIOD_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`period-tab${periodId === tab.id ? " period-tab--active" : ""}`}
                aria-pressed={periodId === tab.id}
                onClick={() => {
                  setPeriodId(tab.id);
                  setActiveIndex(null);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="analytics-summary">
          <div className="analytics-summary__stats">
            <span>
              Gross Volume: <strong>{inrFormatter.format(summary.periodRevenue)}</strong>
            </span>
            <span>
              Period Orders: <strong>{summary.periodOrders}</strong>
            </span>
            <span>
              Peak Day:{" "}
              <strong>
                {summary.peak.label} ({inrFormatter.format(summary.peak.revenue)})
              </strong>
            </span>
            {inspected && (
              <span className="analytics-summary__focus">
                Selected ({inspected.label}):{" "}
                <strong>
                  {inrFormatter.format(inspected.revenue)} &bull; {inspected.orders} orders
                </strong>
              </span>
            )}
          </div>

          <div className="analytics-legend">
            <span className="legend-pill legend-pill--revenue">
              <span className="legend-swatch legend-swatch--revenue" aria-hidden="true" />
              Revenue (INR)
            </span>
            <span className="legend-pill legend-pill--orders">
              <span className="legend-swatch legend-swatch--orders" aria-hidden="true" />
              Orders
            </span>
          </div>
        </div>

        <div className="chart-wrap">
          <svg
            className="analytics-chart"
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label="Daily gross revenue and order volume chart from 23 Nov to 30 Nov 2026"
          >
            <defs>
              <linearGradient id="revAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#146C60" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#146C60" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {yTicks.map((ratio) => {
              const y = pad.top + plotH - ratio * plotH;
              const revVal = Math.round(revCeiling * ratio);
              const ordVal = Math.round(ordersCeiling * ratio);
              return (
                <g key={ratio}>
                  <line
                    x1={pad.left}
                    y1={y}
                    x2={width - pad.right}
                    y2={y}
                    stroke="#E7EEF0"
                    strokeDasharray={ratio === 0 ? undefined : "3 3"}
                  />
                  <text
                    x={pad.left - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="chart-axis-text"
                  >
                    {inrFormatter.format(revVal)}
                  </text>
                  <text
                    x={width - pad.right + 10}
                    y={y + 4}
                    textAnchor="start"
                    className="chart-axis-text"
                  >
                    {ordVal}
                  </text>
                </g>
              );
            })}

            {revAreaPath && <path d={revAreaPath} fill="url(#revAreaGrad)" />}
            {revLinePath && (
              <path
                d={revLinePath}
                fill="none"
                stroke="#146C60"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            )}
            {orderLinePath && (
              <path
                d={orderLinePath}
                fill="none"
                stroke="#2EA378"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
            )}

            {orderPoints.map((pt, idx) => (
              <g key={pt.date}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={activeIndex === idx ? 4.5 : 3.2}
                  fill="#FFFFFF"
                  stroke="#2EA378"
                  strokeWidth="2"
                />
                <circle
                  cx={revPoints[idx].x}
                  cy={revPoints[idx].y}
                  r={activeIndex === idx ? 4.5 : 3}
                  fill="#146C60"
                />
                <text
                  x={pt.x}
                  y={height - 8}
                  textAnchor="middle"
                  className="chart-axis-text"
                >
                  {pt.label}
                </text>
                <rect
                  x={pt.x - plotW / Math.max(series.length * 2, 2)}
                  y={pad.top}
                  width={plotW / Math.max(series.length, 1)}
                  height={plotH}
                  fill="transparent"
                  className="chart-hit-target"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                />
              </g>
            ))}
          </svg>
        </div>
      </div>
    </section>
  );
}
