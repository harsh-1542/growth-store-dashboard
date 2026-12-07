const PRODUCT_CATALOG = {
  "Canvas tote": { category: "Eco Carry", sku: "GS-BAG-01", tint: "#E4F1EC" },
  "Desk organizer": { category: "Workspace", sku: "GS-ORG-02", tint: "#E7F0F4" },
  "Ceramic mug": { category: "Drinkware", sku: "GS-MUG-03", tint: "#F3EFE6" },
  "Notebook set": { category: "Stationery", sku: "GS-NBK-04", tint: "#EAF2EA" },
  "Travel pouch": { category: "Eco Carry", sku: "GS-PCH-05", tint: "#EAEFF6" },
  "Water bottle": { category: "Drinkware", sku: "GS-BTL-06", tint: "#E3F2EE" },
};

const PAYMENT_METHODS = ["UPI", "Credit Card", "NetBanking", "Debit Card"];
const CITIES = ["Mumbai, MH", "Bengaluru, KA", "Delhi, DL", "Pune, MH", "Hyderabad, TS"];

export const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const numberFormatter = new Intl.NumberFormat("en-IN");

/**
 * Formats an ISO date string (YYYY-MM-DD) as "DD Mon" or "DD Mon YYYY".
 */
export function formatShortDate(isoDate, includeYear = false) {
  const date = new Date(`${isoDate}T00:00:00`);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    ...(includeYear ? { year: "numeric" } : {}),
  });
}

/**
 * Builds daily revenue and order count series sorted chronologically.
 */
export function buildDailySeries(transactions) {
  const byDate = new Map();

  for (const tx of transactions) {
    const current = byDate.get(tx.date) || {
      date: tx.date,
      label: formatShortDate(tx.date),
      revenue: 0,
      paidRevenue: 0,
      orders: 0,
    };
    current.revenue += tx.amount;
    if (tx.status === "Paid") {
      current.paidRevenue += tx.amount;
    }
    current.orders += 1;
    byDate.set(tx.date, current);
  }

  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Aggregates top-selling products sorted by gross revenue.
 */
export function buildTopProducts(transactions) {
  const byProduct = new Map();
  let totalRevenue = 0;

  for (const tx of transactions) {
    totalRevenue += tx.amount;
    const meta = PRODUCT_CATALOG[tx.product] || {
      category: "Store Catalog",
      sku: "GS-GEN-00",
      tint: "#E8F0EE",
    };
    const current = byProduct.get(tx.product) || {
      product: tx.product,
      category: meta.category,
      sku: meta.sku,
      tint: meta.tint,
      units: 0,
      revenue: 0,
    };
    current.units += tx.quantity;
    current.revenue += tx.amount;
    byProduct.set(tx.product, current);
  }

  const list = Array.from(byProduct.values()).sort((a, b) => b.revenue - a.revenue);
  const topRevenue = list[0]?.revenue || 1;

  return list.map((item, idx) => ({
    ...item,
    rank: idx + 1,
    sharePct: Math.round((item.revenue / (totalRevenue || 1)) * 100),
    barPct: Math.max(18, Math.round((item.revenue / topRevenue) * 100)),
  }));
}

/**
 * Enriches a transaction record with derived customer, payment, fulfillment, and GST breakdown details.
 */
export function getTransactionDetails(tx) {
  const numMatch = /\d+/.exec(tx.customer || "");
  const index = numMatch ? Number(numMatch[0]) : 1;
  const catalog = PRODUCT_CATALOG[tx.product] || {
    category: "Store Catalog",
    sku: "GS-GEN-00",
  };

  const paymentMethod = PAYMENT_METHODS[index % PAYMENT_METHODS.length];
  const city = CITIES[index % CITIES.length];
  const emailSlug = (tx.customer || "customer").toLowerCase().replace(/\s+/g, ".");
  const stage =
    tx.status === "Paid"
      ? "Dispatched"
      : tx.status === "Pending"
        ? "Awaiting Payment"
        : "Refund Processed";

  const taxableSubtotal = Math.round(tx.amount / 1.18);
  const gstAmount = tx.amount - taxableSubtotal;

  return {
    ...tx,
    sku: catalog.sku,
    category: catalog.category,
    email: `${emailSlug}@growthstore.example`,
    city,
    paymentMethod,
    paymentRef: `${paymentMethod.split(" ")[0].toUpperCase()}/${tx.id.replace("-", "")}942`,
    stage,
    taxableSubtotal,
    gstAmount,
    recordedDate: formatShortDate(tx.date, true),
  };
}
