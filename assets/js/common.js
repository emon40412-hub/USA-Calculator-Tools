(function (global) {
  "use strict";

  const usdFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  function formatUSD(value) {
    const safe = Number.isFinite(value) ? value : 0;
    return usdFormatter.format(safe);
  }

  function formatNumber(value, decimals = 2) {
    const safe = Number.isFinite(value) ? value : 0;
    return safe.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  function readNumber(id, fallback = 0, allowNegative = false) {
    const el = document.getElementById(id);
    if (!el) return fallback;
    const parsed = parseFloat(el.value);
    if (!Number.isFinite(parsed)) return fallback;
    return allowNegative ? parsed : Math.max(0, parsed);
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function copySummary(text, buttonEl) {
    if (!text) return;
    const showCopied = () => {
      if (!buttonEl) return;
      const original = buttonEl.textContent;
      buttonEl.textContent = "Copied!";
      setTimeout(() => {
        buttonEl.textContent = original;
      }, 1500);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showCopied).catch(() => {});
    }
  }

  /**
   * Wire inputs, reset button, and copy button for any calculator page.
   */
  function bindCalculator({ inputIds, defaults, resetBtnId, copyBtnId, onRender }) {
    let latestSummary = "";
    const presetBtns = Array.from(document.querySelectorAll("[data-preset-target][data-preset-value]"));

    const syncPresetHighlights = () => {
      presetBtns.forEach((btn) => {
        const target = document.getElementById(btn.dataset.presetTarget);
        if (!target) return;
        const active = parseFloat(target.value) === parseFloat(btn.dataset.presetValue);
        btn.classList.toggle("active", active);
      });
    };

    const runRender = () => {
      syncPresetHighlights();
      latestSummary = onRender() || "";
    };

    inputIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const eventName = el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(eventName, runRender);
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.dataset.presetTarget);
        if (!target) return;
        target.value = btn.dataset.presetValue;
        runRender();
      });
    });

    if (resetBtnId && defaults) {
      const resetBtn = document.getElementById(resetBtnId);
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          Object.entries(defaults).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (!el) return;
            if (el.type === "checkbox") {
              el.checked = Boolean(val);
            } else {
              el.value = String(val);
            }
          });
          runRender();
        });
      }
    }

    if (copyBtnId) {
      const copyBtn = document.getElementById(copyBtnId);
      if (copyBtn) {
        copyBtn.addEventListener("click", () => copySummary(latestSummary, copyBtn));
      }
    }

    runRender();
    return runRender;
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
      btn.setAttribute("aria-pressed", String(theme === "dark"));
    }
  }

  function initChrome() {
    let savedTheme = "light";
    try {
      savedTheme = localStorage.getItem("quickcalc_theme") || "light";
    } catch (_) {}
    applyTheme(savedTheme);

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
        try {
          localStorage.setItem("quickcalc_theme", next);
        } catch (_) {}
      });
    }

    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("nav-links");
    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const expanded = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(expanded));
      });
    }

    const filterInput = document.getElementById("tool-search");
    if (filterInput) {
      const cards = Array.from(document.querySelectorAll("[data-tool-card]"));
      const emptyState = document.getElementById("empty-search");
      filterInput.addEventListener("input", () => {
        const query = filterInput.value.trim().toLowerCase();
        let visibleCount = 0;
        cards.forEach((card) => {
          const text = card.textContent.toLowerCase();
          const keywords = (card.dataset.keywords || "").toLowerCase();
          const match = !query || text.includes(query) || keywords.includes(query);
          card.classList.toggle("hidden", !match);
          if (match) visibleCount += 1;
        });
        if (emptyState) {
          emptyState.classList.toggle("hidden", visibleCount > 0);
        }
      });
    }
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", initChrome);
  }

  global.CalcCommon = {
    formatUSD,
    formatNumber,
    readNumber,
    setText,
    bindCalculator,
  };
})(typeof window !== "undefined" ? window : globalThis);
