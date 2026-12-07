import React, { useMemo, useState } from "react";
import { inrFormatter } from "../utils/analytics.js";

const STATUS_OPTIONS = [
  { value: "All", label: "All statuses" },
  { value: "Paid", label: "Paid" },
  { value: "Pending", label: "Pending" },
  { value: "Refunded", label: "Refunded" },
];

/**
 * Filterable, searchable, and sortable transaction log table.
 * Clicking a row or its View button opens the TransactionModal details dialog.
 */
export default function TransactionTable({
  transactions,
  searchQuery,
  onSearchChange,
  onSelectTransaction,
}) {
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "desc" });

  const hasActiveControls =
    statusFilter !== "All" || searchQuery.trim().length > 0 || sortConfig.key !== null;

  const visibleTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = transactions.filter((item) => {
      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      return (
        item.id.toLowerCase().includes(query) ||
        item.product.toLowerCase().includes(query) ||
        item.customer.toLowerCase().includes(query)
      );
    });

    if (!sortConfig.key) {
      return filtered;
    }

    return [...filtered].sort((a, b) => {
      const dir = sortConfig.direction === "asc" ? 1 : -1;
      if (sortConfig.key === "amount") {
        return (a.amount - b.amount) * dir;
      }
      if (sortConfig.key === "date") {
        return a.date.localeCompare(b.date) * dir || a.id.localeCompare(b.id) * dir;
      }
      return a.id.localeCompare(b.id) * dir;
    });
  }, [transactions, statusFilter, searchQuery, sortConfig]);

  function handleSort(key) {
    setSortConfig((prev) => {
      if (prev.key !== key) {
        return { key, direction: key === "amount" ? "desc" : "asc" };
      }
      if (prev.direction === "desc") {
        return { key, direction: "asc" };
      }
      return { key: null, direction: "desc" };
    });
  }

  function handleReset() {
    setStatusFilter("All");
    onSearchChange("");
    setSortConfig({ key: null, direction: "desc" });
  }

  function getAriaSort(key) {
    if (sortConfig.key !== key) return "none";
    return sortConfig.direction === "asc" ? "ascending" : "descending";
  }

  function getSortArrow(key) {
    if (sortConfig.key !== key) return "↕";
    return sortConfig.direction === "asc" ? "▲" : "▼";
  }

  const footerText =
    statusFilter === "All" && !searchQuery.trim()
      ? `Showing ${visibleTransactions.length} recent records • click any row for details`
      : `Showing ${visibleTransactions.length} of ${transactions.length} records`;

  return (
    <section
      className="transactions-section"
      id="transactions"
      aria-labelledby="transactions-heading"
    >
      <div className="transactions-card">
        <div className="transactions-card__header">
          <div>
            <h2 className="transactions-card__title" id="transactions-heading">
              Recent transactions
            </h2>
            <p className="panel-card__subtitle">
              Select any order row to inspect full customer, payment, and GST breakdown
            </p>
          </div>

          <div className="transactions-card__controls">
            <label htmlFor="transaction-search" className="sr-only">
              Search orders, products, or customers
            </label>
            <input
              id="transaction-search"
              type="search"
              className="search-input"
              placeholder="Search order, product, customer"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
            />

            <div className="filter-control">
              <label htmlFor="status-filter" className="sr-only">
                Filter transactions by status
              </label>
              <select
                id="status-filter"
                className="filter-select"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <span className="filter-chevron" aria-hidden="true">
                ▾
              </span>
            </div>

            {hasActiveControls && (
              <button
                type="button"
                className="reset-button"
                onClick={handleReset}
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Recent transactions table"
        >
          <table className="transactions-table">
            <thead>
              <tr>
                <th scope="col" aria-sort={getAriaSort("id")}>
                  <button
                    type="button"
                    className={`sort-button${sortConfig.key === "id" ? " sort-button--active" : ""}`}
                    onClick={() => handleSort("id")}
                  >
                    Order
                    <span className="sort-indicator" aria-hidden="true">
                      {getSortArrow("id")}
                    </span>
                  </button>
                </th>
                <th scope="col" aria-sort={getAriaSort("date")}>
                  <button
                    type="button"
                    className={`sort-button${sortConfig.key === "date" ? " sort-button--active" : ""}`}
                    onClick={() => handleSort("date")}
                  >
                    Date
                    <span className="sort-indicator" aria-hidden="true">
                      {getSortArrow("date")}
                    </span>
                  </button>
                </th>
                <th scope="col">Product</th>
                <th scope="col" aria-sort={getAriaSort("amount")}>
                  <button
                    type="button"
                    className={`sort-button${sortConfig.key === "amount" ? " sort-button--active" : ""}`}
                    onClick={() => handleSort("amount")}
                  >
                    Amount
                    <span className="sort-indicator" aria-hidden="true">
                      {getSortArrow("amount")}
                    </span>
                  </button>
                </th>
                <th scope="col" className="col-status-head">Status</th>
                <th scope="col" className="col-action-head">
                  <span className="sr-only">Details</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleTransactions.length === 0 ? (
                <tr className="empty-row">
                  <td colSpan={6} className="empty-state">
                    <p className="empty-state__message">
                      No transactions match the current filters.
                    </p>
                    <button
                      type="button"
                      className="reset-button"
                      onClick={handleReset}
                    >
                      Reset filters
                    </button>
                  </td>
                </tr>
              ) : (
                visibleTransactions.map((tx) => (
                  <tr
                    key={tx.id}
                    className="tx-row"
                    onClick={() => onSelectTransaction(tx)}
                  >
                    <td className="col-order">{tx.id}</td>
                    <td className="col-date">{tx.date}</td>
                    <td className="col-product">
                      <div className="product-cell">
                        <span className="product-cell__name">{tx.product}</span>
                        <span className="product-cell__meta">
                          {tx.customer} &bull; Qty {tx.quantity}
                        </span>
                      </div>
                    </td>
                    <td className="col-amount">
                      {inrFormatter.format(tx.amount)}
                    </td>
                    <td className="col-status">
                      <span
                        className={`status-badge status-badge--${tx.status.toLowerCase()}`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="col-action">
                      <button
                        type="button"
                        className="row-details-btn"
                        aria-label={`View details for ${tx.id}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          onSelectTransaction(tx);
                        }}
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="transactions-card__footer" aria-live="polite">
          {footerText}
        </div>
      </div>
    </section>
  );
}
