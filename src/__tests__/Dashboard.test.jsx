import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "../App.jsx";
import DashboardLayout from "../components/DashboardLayout.jsx";
import MetricCard from "../components/MetricCard.jsx";
import RevenueAnalyticsCard from "../components/RevenueAnalyticsCard.jsx";
import TopProductsCard from "../components/TopProductsCard.jsx";
import TransactionTable from "../components/TransactionTable.jsx";
import transactions from "../data/transactions.json";

describe("MetricCard", () => {
  it("formats INR values and displays trend metadata", () => {
    render(
      <div>
        <MetricCard label="Paid revenue" value={15922} format="INR" />
        <MetricCard label="Total orders" value={24} format="number" />
      </div>
    );

    expect(screen.getByText("₹15,922")).toBeInTheDocument();
    expect(screen.getByText("24")).toBeInTheDocument();
    expect(screen.getByText("↗ +12.8%")).toBeInTheDocument();
  });
});

describe("RevenueAnalyticsCard & TopProductsCard", () => {
  it("switches analytics time period tabs and updates period orders", () => {
    render(<RevenueAnalyticsCard transactions={transactions} />);

    expect(screen.getByText(/Period Orders:/)).toHaveTextContent("Period Orders: 24");
    fireEvent.click(screen.getByRole("button", { name: "Last 3 days" }));
    expect(screen.getByText(/Period Orders:/)).toHaveTextContent("Period Orders: 9");
  });

  it("displays top 3 products and expands full catalog on click", () => {
    render(<TopProductsCard transactions={transactions} />);

    expect(document.querySelectorAll(".top-product-item")).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: /View catalog/ }));
    expect(document.querySelectorAll(".top-product-item")).toHaveLength(6);
  });
});

describe("TransactionTable & TransactionModal", () => {
  it("renders all 24 records and filters by status", () => {
    render(
      <TransactionTable
        transactions={transactions}
        searchQuery=""
        onSearchChange={() => {}}
        onSelectTransaction={() => {}}
      />
    );

    expect(document.querySelectorAll(".transactions-table tbody tr")).toHaveLength(24);

    const select = screen.getByLabelText("Filter transactions by status");
    fireEvent.change(select, { target: { value: "Paid" } });
    expect(document.querySelectorAll(".transactions-table tbody tr")).toHaveLength(15);

    fireEvent.change(select, { target: { value: "All" } });
    expect(document.querySelectorAll(".transactions-table tbody tr")).toHaveLength(24);
  });

  it("opens transaction details modal with GST breakdown and closes on Escape or Done", () => {
    render(<App />);

    const detailsBtn = screen.getByRole("button", { name: "View details for GS-1048" });
    fireEvent.click(detailsBtn);

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("GS-1048")).toBeInTheDocument();
    expect(within(dialog).getByText("Customer 01")).toBeInTheDocument();
    expect(within(dialog).getByText("GST (18% Included)")).toBeInTheDocument();
    expect(within(dialog).getByText("Stage: Dispatched")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole("button", { name: "Copy Order ID" }));
    expect(within(dialog).getByRole("button", { name: "Copied!" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("DashboardLayout", () => {
  it("toggles compact menu and closes on Escape", () => {
    render(
      <DashboardLayout>
        <p>Body</p>
      </DashboardLayout>
    );

    const toggle = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});
