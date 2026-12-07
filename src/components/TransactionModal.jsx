import React, { useEffect, useRef, useState } from "react";
import { getTransactionDetails, inrFormatter } from "../utils/analytics.js";

/**
 * Accessible dialog modal showing full customer, payment, fulfillment, and GST breakdown
 * for a selected transaction record.
 */
export default function TransactionModal({ transaction, onClose }) {
  const [copied, setCopied] = useState(false);
  const doneButtonRef = useRef(null);

  useEffect(() => {
    if (!transaction) return;
    setCopied(false);
    doneButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [transaction, onClose]);

  if (!transaction) return null;

  const details = getTransactionDetails(transaction);

  async function handleCopyId() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(details.id);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-order-title"
      >
        <div className="modal-header">
          <div>
            <div className="modal-title-row">
              <h2 className="modal-title" id="modal-order-title">
                {details.id}
              </h2>
              <span
                className={`status-badge status-badge--${details.status.toLowerCase()}`}
              >
                {details.status}
              </span>
            </div>
            <p className="modal-subtitle">
              Recorded on {details.recordedDate}
            </p>
          </div>

          <button
            type="button"
            className="modal-close"
            aria-label="Close transaction details"
            onClick={onClose}
          >
            &times;
          </button>
        </div>

        <div className="modal-meta-grid">
          <div className="modal-meta-block">
            <p className="modal-section-label">Customer</p>
            <p className="modal-meta-primary">{details.customer}</p>
            <p className="modal-meta-secondary">{details.email}</p>
            <p className="modal-meta-secondary">{details.city}</p>
          </div>

          <div className="modal-meta-block">
            <p className="modal-section-label">Payment &amp; Fulfillment</p>
            <p className="modal-meta-primary">{details.paymentMethod}</p>
            <p className="modal-meta-secondary">{details.paymentRef}</p>
            <p className="modal-meta-stage">Stage: {details.stage}</p>
          </div>
        </div>

        <div className="modal-divider" />

        <div className="modal-item-section">
          <p className="modal-section-label">Order Item</p>
          <div className="modal-item-card">
            <div>
              <p className="modal-item-card__name">{details.product}</p>
              <p className="modal-item-card__meta">
                SKU: {details.sku} &bull; Qty: {details.quantity}
              </p>
            </div>
            <p className="modal-item-card__amount">
              {inrFormatter.format(details.amount)}
            </p>
          </div>
        </div>

        <div className="modal-totals">
          <div className="modal-totals__row">
            <span>Taxable Subtotal</span>
            <span>{inrFormatter.format(details.taxableSubtotal)}</span>
          </div>
          <div className="modal-totals__row">
            <span>GST (18% Included)</span>
            <span>{inrFormatter.format(details.gstAmount)}</span>
          </div>
          <div className="modal-totals__row">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div className="modal-totals__row modal-totals__row--final">
            <span>Total Amount</span>
            <span className="modal-totals__final-value">
              {inrFormatter.format(details.amount)}
            </span>
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="modal-secondary-btn"
            onClick={handleCopyId}
          >
            {copied ? "Copied!" : "Copy Order ID"}
          </button>
          <button
            ref={doneButtonRef}
            type="button"
            className="modal-primary-btn"
            onClick={onClose}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
