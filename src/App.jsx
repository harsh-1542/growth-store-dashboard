import React, { useState } from "react";
import DashboardLayout from "./components/DashboardLayout.jsx";
import MetricCard from "./components/MetricCard.jsx";
import RevenueAnalyticsCard from "./components/RevenueAnalyticsCard.jsx";
import TopProductsCard from "./components/TopProductsCard.jsx";
import TransactionModal from "./components/TransactionModal.jsx";
import TransactionTable from "./components/TransactionTable.jsx";
import metrics from "./data/metrics.json";
import transactions from "./data/transactions.json";

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  function handleSelectProduct(productName) {
    setSearchQuery(productName);
    document.getElementById("transactions")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <DashboardLayout>
      <header className="page-header" id="overview">
        <div className="page-header__left">
          <p className="page-breadcrumb">Home / Dashboard</p>
          <h1 className="page-title">Sales Overview</h1>
          <p className="page-subtitle">23–30 Nov 2026 &bull; INR</p>
        </div>

        <div className="page-header__right">
          <label htmlFor="header-search" className="sr-only">
            Quick search orders
          </label>
          <input
            id="header-search"
            type="search"
            className="header-search-input"
            placeholder="Search order or customer"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          <span className="header-period-pill">23–30 Nov 2026</span>
          <span className="header-profile-pill">Internal Admin</span>
        </div>
      </header>

      <div className="dashboard-grid">
        <section className="metrics-section" aria-label="Sales metrics">
          {metrics.map((metric) => (
            <MetricCard
              key={metric.label}
              label={metric.label}
              value={metric.value}
              format={metric.format}
            />
          ))}
        </section>

        <RevenueAnalyticsCard transactions={transactions} />

        <TopProductsCard
          transactions={transactions}
          onSelectProduct={handleSelectProduct}
        />

        <TransactionTable
          transactions={transactions}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectTransaction={setSelectedTransaction}
        />
      </div>

      <TransactionModal
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </DashboardLayout>
  );
}
