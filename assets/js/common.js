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

  function formatCompactUSD(value) {
    const safe = Number.isFinite(value) ? value : 0;
    if (Math.abs(safe) >= 1000000) return `$${(safe / 1000000).toFixed(1)}M`;
    if (Math.abs(safe) >= 1000) return `$${(safe / 1000).toFixed(1)}k`;
    return `$${Math.round(safe)}`;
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

  let toastTimer = null;

  function showToast(message) {
    if (typeof document === "undefined" || !message) return;
    let toast = document.getElementById("quickcalc-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "quickcalc-toast";
      toast.className = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("visible");
    }, 2200);
  }

  function copySummary(text, buttonEl, toastMessage) {
    if (!text) return;
    const showCopied = () => {
      showToast(toastMessage || "Copied to clipboard!");
      if (!buttonEl) return;
      const original = buttonEl.dataset.origLabel || buttonEl.textContent;
      buttonEl.dataset.origLabel = original;
      buttonEl.textContent = "Copied!";
      setTimeout(() => {
        buttonEl.textContent = original;
      }, 1500);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showCopied).catch(() => fallbackCopy(text, showCopied));
    } else {
      fallbackCopy(text, showCopied);
    }
  }

  function fallbackCopy(text, onSuccess) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      onSuccess();
    } catch (_) {}
  }

  function exportCSV(filename, headers, rows) {
    if (typeof document === "undefined" || !Array.isArray(rows) || rows.length === 0) return;
    const escapeCell = (val) => {
      const str = String(val === undefined || val === null ? "" : val);
      return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
    };
    const csvLines = [headers.map(escapeCell).join(",")];
    rows.forEach((row) => {
      csvLines.push(row.map(escapeCell).join(","));
    });
    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename || "quickcalc-export.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Exported ${link.download}`);
  }

  /**
   * Render an interactive SVG Donut Chart + breakdown legend.
   */
  function renderDonutChart(containerId, segments, centerLabel, centerValue) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const cleanSegs = segments.map((s) => ({
      ...s,
      value: Math.max(0, Number.isFinite(s.value) ? s.value : 0),
    }));
    const total = cleanSegs.reduce((sum, s) => sum + s.value, 0);

    const r = 48;
    const circumference = 2 * Math.PI * r;
    let offset = 0;

    const circles =
      total > 0
        ? cleanSegs
            .filter((s) => s.value > 0)
            .map((seg) => {
              const len = (seg.value / total) * circumference;
              const dashArray = `${len.toFixed(2)} ${(circumference - len).toFixed(2)}`;
              const dashOffset = (-offset).toFixed(2);
              offset += len;
              return `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${seg.color}" stroke-width="14" stroke-dasharray="${dashArray}" stroke-dashoffset="${dashOffset}" stroke-linecap="butt"/>`;
            })
            .join("")
        : `<circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--border)" stroke-width="14"/>`;

    const legend = cleanSegs
      .map((seg) => {
        const pct = total > 0 ? ((seg.value / total) * 100).toFixed(1) : "0.0";
        return `<div class="legend-row">
          <span class="legend-left"><span class="dot" style="background:${seg.color};"></span>${seg.label}</span>
          <strong>${seg.display || formatUSD(seg.value)} (${pct}%)</strong>
        </div>`;
      })
      .join("");

    container.innerHTML = `
      <div class="donut-layout">
        <div class="donut-svg-wrap">
          <svg class="donut-svg" viewBox="0 0 120 120" role="img" aria-label="${centerLabel}">
            <g transform="rotate(-90 60 60)">${circles}</g>
            <text x="60" y="54" text-anchor="middle" fill="var(--muted)" font-size="8.5" font-weight="600">${centerLabel}</text>
            <text x="60" y="70" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="800">${centerValue}</text>
          </svg>
        </div>
        <div class="donut-legend">${legend}</div>
      </div>
    `;
  }

  /**
   * Render an SVG stacked bar chart for Compound Interest growth schedule.
   */
  function renderGrowthChart(containerId, schedule) {
    const container = document.getElementById(containerId);
    if (!container || !Array.isArray(schedule) || schedule.length === 0) return;

    const maxSteps = 20;
    let rows = schedule;
    if (schedule.length > maxSteps) {
      const step = Math.ceil(schedule.length / maxSteps);
      rows = schedule.filter((_, idx) => idx % step === 0 || idx === schedule.length - 1);
    }

    const maxVal = Math.max(1, ...rows.map((r) => r.endingBalance));
    const width = 460;
    const height = 165;
    const padLeft = 44;
    const padRight = 10;
    const padTop = 12;
    const padBottom = 24;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const slotW = plotW / rows.length;
    const barW = Math.max(6, Math.min(26, slotW * 0.68));

    const bars = rows
      .map((row, idx) => {
        const x = padLeft + idx * slotW + (slotW - barW) / 2;
        const contribH = (row.totalContributions / maxVal) * plotH;
        const interestH = (row.totalInterest / maxVal) * plotH;
        const yContrib = padTop + plotH - contribH;
        const yInterest = yContrib - interestH;
        const showLabel = rows.length <= 12 || idx === 0 || idx === rows.length - 1 || idx % 3 === 0;
        return `
          <g>
            <title>Year ${row.year}: ${formatUSD(row.endingBalance)}</title>
            <rect x="${x.toFixed(1)}" y="${yContrib.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, contribH).toFixed(1)}" rx="2" fill="var(--accent)"/>
            <rect x="${x.toFixed(1)}" y="${yInterest.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(0, interestH).toFixed(1)}" rx="2" fill="var(--primary)"/>
            ${showLabel ? `<text x="${(x + barW / 2).toFixed(1)}" y="${height - 6}" text-anchor="middle" fill="var(--muted)" font-size="9">Y${row.year}</text>` : ""}
          </g>`;
      })
      .join("");

    const midVal = maxVal / 2;
    container.innerHTML = `
      <div class="growth-svg-wrap">
        <svg class="growth-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Savings growth chart">
          <line x1="${padLeft}" y1="${padTop}" x2="${width - padRight}" y2="${padTop}" stroke="var(--border)" stroke-dasharray="3 3"/>
          <line x1="${padLeft}" y1="${padTop + plotH / 2}" x2="${width - padRight}" y2="${padTop + plotH / 2}" stroke="var(--border)" stroke-dasharray="3 3"/>
          <line x1="${padLeft}" y1="${padTop + plotH}" x2="${width - padRight}" y2="${padTop + plotH}" stroke="var(--border)"/>
          <text x="${padLeft - 6}" y="${padTop + 4}" text-anchor="end" fill="var(--muted)" font-size="9">${formatCompactUSD(maxVal)}</text>
          <text x="${padLeft - 6}" y="${padTop + plotH / 2 + 3}" text-anchor="end" fill="var(--muted)" font-size="9">${formatCompactUSD(midVal)}</text>
          <text x="${padLeft - 6}" y="${padTop + plotH}" text-anchor="end" fill="var(--muted)" font-size="9">$0</text>
          ${bars}
        </svg>
      </div>
      <div class="bar-legend">
        <span><span class="dot" style="background: var(--accent);"></span>Total Contributions</span>
        <span><span class="dot" style="background: var(--primary);"></span>Compound Interest</span>
      </div>
    `;
  }

  /**
   * Wire inputs, two-way synced range sliders, URL sharing, comparison snapshots, reset, and copy.
   */
  function bindCalculator({
    inputIds,
    defaults,
    resetBtnId,
    copyBtnId,
    onRender,
    getSnapshot,
    getCsvData,
    csvFilename,
  }) {
    let latestSummary = "";
    let pinnedSnapshot = null;
    const presetBtns = Array.from(document.querySelectorAll("[data-preset-target][data-preset-value]"));
    const syncSliders = Array.from(document.querySelectorAll("input[type='range'][data-sync]"));

    // Restore any matching inputs passed via URL query parameters for shareable calculations
    try {
      const params = new URLSearchParams(window.location.search);
      inputIds.forEach((id) => {
        if (!params.has(id)) return;
        const el = document.getElementById(id);
        if (!el) return;
        const raw = params.get(id);
        if (el.type === "checkbox") {
          el.checked = raw === "1" || raw === "true";
        } else if (raw !== null && raw !== "") {
          el.value = raw;
        }
      });
    } catch (_) {}

    const syncSlidersFromInputs = () => {
      syncSliders.forEach((slider) => {
        const target = document.getElementById(slider.dataset.sync);
        if (!target) return;
        const val = parseFloat(target.value);
        if (!Number.isFinite(val)) return;
        const min = parseFloat(slider.min);
        const max = parseFloat(slider.max);
        slider.value = String(Math.min(max, Math.max(min, val)));
      });
    };

    const syncPresetHighlights = () => {
      presetBtns.forEach((btn) => {
        const target = document.getElementById(btn.dataset.presetTarget);
        if (!target) return;
        const active = parseFloat(target.value) === parseFloat(btn.dataset.presetValue);
        btn.classList.toggle("active", active);
      });
    };

    const buildShareUrl = () => {
      const url = new URL(window.location.href);
      const params = new URLSearchParams();
      inputIds.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        params.set(id, el.type === "checkbox" ? (el.checked ? "1" : "0") : el.value);
      });
      url.search = params.toString();
      return url.toString();
    };

    const renderComparePanel = () => {
      const existing = document.getElementById("compare-snapshot-panel");
      if (!pinnedSnapshot || !getSnapshot) {
        if (existing) existing.remove();
        return;
      }
      const live = getSnapshot();
      if (!live) return;

      let panel = existing;
      if (!panel) {
        const resultPanel = document.querySelector(".calc-layout section[aria-live='polite']") || document.querySelector("section[aria-live='polite']");
        if (!resultPanel) return;
        panel = document.createElement("div");
        panel.id = "compare-snapshot-panel";
        panel.className = "compare-panel";
        resultPanel.appendChild(panel);
      }

      const diff = live.numericValue - pinnedSnapshot.numericValue;
      const absDiff = Math.abs(diff);
      const diffPrefix = diff > 0 ? "+" : diff < 0 ? "-" : "";
      const diffFormatted = live.isCurrency === false
        ? `${diffPrefix}${formatNumber(absDiff, 2)}${live.unit || ""}`
        : `${diffPrefix}${formatUSD(absDiff)}${live.unit || ""}`;

      panel.innerHTML = `
        <div class="compare-header">
          <h3>Side-by-Side Scenario Comparison</h3>
          <button type="button" class="preset-btn" id="clear-compare-btn">Clear</button>
        </div>
        <div class="compare-grid">
          <div class="compare-col">
            <div class="c-label">Scenario A (Pinned)</div>
            <div class="c-main">${pinnedSnapshot.primary}</div>
            <div class="c-sub">${pinnedSnapshot.detail}</div>
          </div>
          <div class="compare-col">
            <div class="c-label">Scenario B (Live)</div>
            <div class="c-main">${live.primary}</div>
            <div class="c-sub">${live.detail}</div>
          </div>
        </div>
        <div class="compare-delta">Difference (Live vs. Pinned): <strong>${diffFormatted}</strong></div>
      `;

      const clearBtn = document.getElementById("clear-compare-btn");
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          pinnedSnapshot = null;
          renderComparePanel();
        });
      }
    };

    const runRender = () => {
      syncSlidersFromInputs();
      syncPresetHighlights();
      latestSummary = onRender() || "";
      renderComparePanel();
    };

    inputIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const eventName = el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(eventName, runRender);
    });

    syncSliders.forEach((slider) => {
      slider.addEventListener("input", () => {
        const target = document.getElementById(slider.dataset.sync);
        if (!target) return;
        target.value = slider.value;
        runRender();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.dataset.presetTarget);
        if (!target) return;
        target.value = btn.dataset.presetValue;
        runRender();
      });
    });

    const resetBtn = resetBtnId ? document.getElementById(resetBtnId) : null;
    if (resetBtn && defaults) {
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
        showToast("Reset to defaults");
      });
    }

    const copyBtn = copyBtnId ? document.getElementById(copyBtnId) : null;
    if (copyBtn) {
      copyBtn.addEventListener("click", () => copySummary(latestSummary, copyBtn, "Summary copied to clipboard!"));
    }

    // Auto-wire Share, Pin Compare, Print, and CSV buttons inside the calculator action bar
    const actionRow = (copyBtn && copyBtn.closest(".action-row")) || (resetBtn && resetBtn.closest(".action-row"));
    if (actionRow) {
      if (!document.getElementById("share-btn")) {
        const shareBtn = document.createElement("button");
        shareBtn.id = "share-btn";
        shareBtn.type = "button";
        shareBtn.className = "btn btn-secondary";
        shareBtn.textContent = "Share Link";
        shareBtn.addEventListener("click", () => copySummary(buildShareUrl(), shareBtn, "Shareable calculation link copied!"));
        actionRow.appendChild(shareBtn);
      }

      if (getSnapshot && !document.getElementById("compare-btn")) {
        const compareBtn = document.createElement("button");
        compareBtn.id = "compare-btn";
        compareBtn.type = "button";
        compareBtn.className = "btn btn-secondary";
        compareBtn.textContent = "Pin Compare";
        compareBtn.addEventListener("click", () => {
          pinnedSnapshot = getSnapshot();
          renderComparePanel();
          showToast("Scenario A pinned! Adjust inputs to compare.");
        });
        actionRow.appendChild(compareBtn);
      }

      if (getCsvData && !document.getElementById("csv-btn")) {
        const csvBtn = document.createElement("button");
        csvBtn.id = "csv-btn";
        csvBtn.type = "button";
        csvBtn.className = "btn btn-secondary";
        csvBtn.textContent = "Export CSV";
        csvBtn.addEventListener("click", () => {
          const data = getCsvData();
          if (data && data.rows && data.rows.length) {
            exportCSV(csvFilename || "quickcalc-schedule.csv", data.headers, data.rows);
          }
        });
        actionRow.appendChild(csvBtn);
      }

      if (!document.getElementById("print-btn")) {
        const printBtn = document.createElement("button");
        printBtn.id = "print-btn";
        printBtn.type = "button";
        printBtn.className = "btn btn-secondary";
        printBtn.textContent = "Print / PDF";
        printBtn.addEventListener("click", () => {
          if (typeof window.print === "function") window.print();
        });
        actionRow.appendChild(printBtn);
      }

      if (!document.getElementById("save-calc-btn")) {
        const saveBtn = document.createElement("button");
        saveBtn.id = "save-calc-btn";
        saveBtn.type = "button";
        saveBtn.className = "btn btn-secondary";
        saveBtn.textContent = "Save Result";
        saveBtn.addEventListener("click", () => {
          const snap = getSnapshot ? getSnapshot() : null;
          const label = snap
            ? `${document.title.split("—")[0].trim()}: ${snap.primary}`
            : latestSummary.slice(0, 56);
          saveCalculationBookmark(label || "Saved Calculation", buildShareUrl());
        });
        actionRow.appendChild(saveBtn);
      }
    }

    runRender();
    return runRender;
  }

  const SAVED_KEY = "quickcalc_saved";

  function loadSavedBookmarks() {
    try {
      const items = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
      return Array.isArray(items) ? items : [];
    } catch (_) {
      return [];
    }
  }

  function saveCalculationBookmark(label, url) {
    const items = loadSavedBookmarks().filter((item) => item && item.url !== url);
    items.unshift({
      id: Date.now(),
      label: String(label).slice(0, 72),
      url: String(url),
    });
    if (items.length > 10) items.pop();
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(items));
    } catch (_) {}
    renderSavedTray();
    showToast("Saved to your local bookmarks!");
  }

  function renderSavedTray() {
    if (typeof document === "undefined") return;
    const mainEl = document.querySelector("main.container");
    if (!mainEl) return;

    const items = loadSavedBookmarks();
    let tray = document.getElementById("saved-calcs-tray");
    if (!items.length) {
      if (tray) tray.remove();
      return;
    }

    if (!tray) {
      tray = document.createElement("section");
      tray.id = "saved-calcs-tray";
      tray.className = "saved-tray";
      tray.setAttribute("aria-label", "Saved calculation bookmarks");
      const adAnchor = document.getElementById("native-ad-slot");
      if (adAnchor && adAnchor.parentNode && adAnchor.parentNode.insertBefore) {
        adAnchor.parentNode.insertBefore(tray, adAnchor);
      } else if (mainEl.appendChild) {
        mainEl.appendChild(tray);
      }
    }

    tray.innerHTML = "";
    const head = document.createElement("div");
    head.className = "saved-tray-head";
    const h2 = document.createElement("h2");
    h2.textContent = `Saved Calculations (${items.length})`;
    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "preset-btn";
    clearBtn.textContent = "Clear All";
    clearBtn.addEventListener("click", () => {
      try {
        localStorage.removeItem(SAVED_KEY);
      } catch (_) {}
      renderSavedTray();
      showToast("Cleared saved calculations");
    });
    head.appendChild(h2);
    head.appendChild(clearBtn);

    const chips = document.createElement("div");
    chips.className = "saved-chips";
    items.forEach((item, idx) => {
      const chip = document.createElement("div");
      chip.className = "saved-chip";
      const link = document.createElement("a");
      link.href = item.url;
      link.textContent = item.label;
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "saved-chip-remove";
      rm.setAttribute("aria-label", "Remove saved calculation");
      rm.textContent = "×";
      rm.addEventListener("click", () => {
        const next = loadSavedBookmarks().filter((_, i) => i !== idx);
        try {
          localStorage.setItem(SAVED_KEY, JSON.stringify(next));
        } catch (_) {}
        renderSavedTray();
      });
      chip.appendChild(link);
      chip.appendChild(rm);
      chips.appendChild(chip);
    });

    tray.appendChild(head);
    tray.appendChild(chips);
  }

  function initTableLoaders() {
    if (typeof document === "undefined" || window.__quickCalcTableBound) return;
    window.__quickCalcTableBound = true;
    document.addEventListener("click", (e) => {
      const row = e.target && e.target.closest ? e.target.closest("tr[data-load-json]") : null;
      if (!row) return;
      try {
        const data = JSON.parse(row.dataset.loadJson || "{}");
        Object.entries(data).forEach(([id, val]) => {
          const el = document.getElementById(id);
          if (!el) return;
          if (el.type === "checkbox") {
            el.checked = Boolean(val);
            el.dispatchEvent(new Event("change", { bubbles: true }));
          } else {
            el.value = String(val);
            const evName = el.tagName === "SELECT" ? "change" : "input";
            el.dispatchEvent(new Event(evName, { bubbles: true }));
          }
        });
        const layout = document.querySelector(".calc-layout");
        if (layout && layout.scrollIntoView) {
          layout.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        showToast(row.dataset.loadLabel || "Loaded preset into calculator!");
      } catch (_) {}
    });
  }

  const SPONSORED_PARTNER = {
    url: "https://asiafilm.org/4/c039b7502ca95e3f47413a28ae082cd1",
    badge: "Sponsored",
    title: "Featured Partner Offer",
    description: "QuickCalc US remains 100% free with support from our partners. Explore today's featured partner link.",
    cta: "Visit Partner Offer",
  };

  const NATIVE_AD_UNIT = {
    containerId: "container-c54840f0060457f7a9a66b392ac69ee6",
    scriptSrc: "https://bicea.org/21/c54840f0060457f7a9a66b392ac69ee6",
  };

  function renderSponsoredBanner() {
    if (!document.body.dataset.calc) {
      return;
    }
    const mainEl = document.querySelector("main.container");
    if (!mainEl) return;

    if (!document.getElementById(NATIVE_AD_UNIT.containerId)) {
      const nativeSlot = document.createElement("aside");
      nativeSlot.id = "native-ad-slot";
      nativeSlot.className = "native-ad-slot";
      nativeSlot.setAttribute("aria-label", "Sponsored advertisement");

      const badge = document.createElement("span");
      badge.className = "sponsored-badge";
      badge.textContent = "Sponsored";

      const container = document.createElement("div");
      container.id = NATIVE_AD_UNIT.containerId;

      const script = document.createElement("script");
      script.async = true;
      script.setAttribute("fetchpriority", "high");
      script.setAttribute("data-cfasync", "false");
      script.src = NATIVE_AD_UNIT.scriptSrc;

      nativeSlot.appendChild(badge);
      nativeSlot.appendChild(container);
      nativeSlot.appendChild(script);
      mainEl.appendChild(nativeSlot);
    }

    if (!document.getElementById("sponsored-slot")) {
      const aside = document.createElement("aside");
      aside.id = "sponsored-slot";
      aside.className = "sponsored-card";
      aside.setAttribute("aria-label", "Sponsored partner offer");
      aside.innerHTML = `
        <div class="sponsored-meta">
          <span class="sponsored-badge">${SPONSORED_PARTNER.badge}</span>
          <h3>${SPONSORED_PARTNER.title}</h3>
          <p>${SPONSORED_PARTNER.description}</p>
        </div>
        <a class="btn btn-primary" href="${SPONSORED_PARTNER.url}" rel="sponsored noopener noreferrer">${SPONSORED_PARTNER.cta} &rarr;</a>
      `;
      const anchor = document.getElementById("native-ad-slot");
      if (anchor && anchor.parentNode) {
        anchor.parentNode.insertBefore(aside, anchor.nextSibling);
      } else {
        mainEl.appendChild(aside);
      }
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.textContent = theme === "light" ? "Dark Mode" : "Light Mode";
      btn.setAttribute("aria-pressed", String(theme === "light"));
    }
  }

  function initChrome() {
    let savedTheme = "dark";
    try {
      savedTheme = localStorage.getItem("quickcalc_theme") || "dark";
    } catch (_) {}
    applyTheme(savedTheme);

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme") || "dark";
        const next = current === "dark" ? "light" : "dark";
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

    renderSponsoredBanner();
    renderSavedTray();
    initTableLoaders();

    if (!window.__quickCalcSlashSearchBound) {
      window.__quickCalcSlashSearchBound = true;
      document.addEventListener("keydown", (e) => {
        if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
        const tag = (e.target && e.target.tagName) || "";
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        const searchEl = document.getElementById("tool-search");
        if (searchEl) {
          e.preventDefault();
          searchEl.focus();
        }
      });
    }

    if (
      typeof navigator !== "undefined" &&
      "serviceWorker" in navigator &&
      window.location.protocol !== "file:"
    ) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", initChrome);
  }

  global.CalcCommon = {
    formatUSD,
    formatCompactUSD,
    formatNumber,
    readNumber,
    setText,
    showToast,
    copySummary,
    exportCSV,
    renderDonutChart,
    renderGrowthChart,
    bindCalculator,
  };
})(typeof window !== "undefined" ? window : globalThis);
