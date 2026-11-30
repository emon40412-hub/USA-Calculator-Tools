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
   * Wire inputs, two-way synced range sliders, preset buttons, reset, and copy.
   */
  function bindCalculator({ inputIds, defaults, resetBtnId, copyBtnId, onRender }) {
    let latestSummary = "";
    const presetBtns = Array.from(document.querySelectorAll("[data-preset-target][data-preset-value]"));
    const syncSliders = Array.from(document.querySelectorAll("input[type='range'][data-sync]"));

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

    const runRender = () => {
      syncSlidersFromInputs();
      syncPresetHighlights();
      latestSummary = onRender() || "";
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
    copySummary,
    renderDonutChart,
    renderGrowthChart,
    bindCalculator,
  };
})(typeof window !== "undefined" ? window : globalThis);
