import React, { useMemo, useState } from "react";
import { buildTopProducts, inrFormatter } from "../utils/analytics.js";

function ProductThumb({ item }) {
  const initials = item.product
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="product-thumb"
      style={{ backgroundColor: item.tint }}
      aria-hidden="true"
    >
      <span className="product-thumb__text">{initials}</span>
    </div>
  );
}

/**
 * Ranked top-selling products card computed from transactions.json.
 */
export default function TopProductsCard({ transactions, onSelectProduct }) {
  const [showAll, setShowAll] = useState(false);

  const products = useMemo(() => buildTopProducts(transactions), [transactions]);
  const visibleProducts = showAll ? products : products.slice(0, 3);

  return (
    <section className="products-section" aria-labelledby="top-products-heading">
      <div className="panel-card">
        <div className="products-card__header">
          <div>
            <h2 className="panel-card__title" id="top-products-heading">
              Top Selling Products
            </h2>
            <p className="panel-card__subtitle">
              Highest-performing store SKUs by gross revenue (23–30 Nov 2026)
            </p>
          </div>

          <button
            type="button"
            className="text-action-button"
            onClick={() => setShowAll((prev) => !prev)}
          >
            {showAll ? "Show top 3" : `View catalog (${products.length})`} &rsaquo;
          </button>
        </div>

        <ul className="top-products-list">
          {visibleProducts.map((item) => (
            <li key={item.product} className="top-product-item">
              <div className="top-product-item__row">
                <div className="top-product-item__left">
                  <ProductThumb item={item} />
                  <div>
                    <button
                      type="button"
                      className="top-product-item__name"
                      onClick={() => onSelectProduct?.(item.product)}
                    >
                      {item.product}
                    </button>
                    <p className="top-product-item__meta">
                      {item.category} &bull; {item.units} units sold
                    </p>
                  </div>
                </div>

                <div className="top-product-item__right">
                  <p className="top-product-item__revenue">
                    {inrFormatter.format(item.revenue)}
                  </p>
                  <p className="top-product-item__share">
                    #{item.rank} &bull; {item.sharePct}% share
                  </p>
                </div>
              </div>

              <div className="share-bar" aria-hidden="true">
                <div
                  className="share-bar__fill"
                  style={{ width: `${item.barPct}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
