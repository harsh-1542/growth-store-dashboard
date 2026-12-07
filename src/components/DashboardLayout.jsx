import React, { useEffect, useRef, useState } from "react";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", href: "#overview" },
  { id: "transactions", label: "Transactions", href: "#transactions" },
];

/**
 * Responsive dashboard shell with a persistent 232px desktop sidebar (>= 1024px),
 * compact mobile/tablet header menu (< 1024px), Escape key support, and scroll-synced links.
 */
export default function DashboardLayout({ children }) {
  const [activeSection, setActiveSection] = useState("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const overviewEl = document.getElementById("overview");
    const transactionsEl = document.getElementById("transactions");
    if (!overviewEl || !transactionsEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 40) {
          setActiveSection("overview");
          return;
        }
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-10% 0px -70% 0px", threshold: 0 }
    );

    observer.observe(overviewEl);
    observer.observe(transactionsEl);

    return () => observer.disconnect();
  }, []);

  function handleNavClick(sectionId) {
    setActiveSection(sectionId);
    setMenuOpen(false);
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <aside className="sidebar" aria-label="Primary sidebar">
        <a
          className="brand"
          href="#overview"
          onClick={() => handleNavClick("overview")}
        >
          <img
            className="brand__logo"
            src="/logo.svg"
            alt="Growth Store logo"
            width="36"
            height="36"
          />
          <span className="brand__name">Growth Store</span>
        </a>

        <p className="nav-section-label" id="sidebar-nav-heading">
          Workspace
        </p>
        <nav aria-labelledby="sidebar-nav-heading">
          <ul className="nav-list">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className={`nav-link${isActive ? " nav-link--active" : ""}`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => handleNavClick(item.id)}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar__footer">Internal admin</div>
      </aside>

      <header className="compact-header">
        <a
          className="brand"
          href="#overview"
          onClick={() => handleNavClick("overview")}
        >
          <img
            className="brand__logo"
            src="/logo.svg"
            alt="Growth Store logo"
            width="32"
            height="32"
          />
          <span className="brand__name">Growth Store</span>
        </a>

        <button
          ref={menuButtonRef}
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="compact-navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </header>

      {menuOpen && (
        <div className="compact-menu-panel" id="compact-navigation">
          <p className="nav-section-label" id="compact-nav-heading">
            Workspace
          </p>
          <nav aria-labelledby="compact-nav-heading">
            <ul className="nav-list">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      className={`nav-link${isActive ? " nav-link--active" : ""}`}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => handleNavClick(item.id)}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="compact-menu-panel__footer">Internal admin</div>
        </div>
      )}

      <main className="main-content" id="main-content" tabIndex={-1}>
        <div className="content-container">{children}</div>
      </main>
    </div>
  );
}
