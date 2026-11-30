(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.QuickCalcEngine = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function nonNegative(val) {
    return Number.isFinite(val) ? Math.max(0, val) : 0;
  }

  function calculateHourlyToSalary({
    hourlyRate,
    hoursPerWeek = 40,
    weeksPerYear = 52,
    overtimeHoursPerWeek = 0,
    overtimeMultiplier = 1.5,
  }) {
    const rate = nonNegative(hourlyRate);
    const hours = nonNegative(hoursPerWeek);
    const weeks = Math.min(52, nonNegative(weeksPerYear));
    const otHours = nonNegative(overtimeHoursPerWeek);
    const otMult = Math.max(1, nonNegative(overtimeMultiplier));

    const regularWeekly = rate * hours;
    const overtimeWeekly = rate * otMult * otHours;
    const weekly = regularWeekly + overtimeWeekly;
    const annual = weekly * weeks;
    const totalWeeklyHours = hours + otHours;

    return {
      annual,
      monthly: annual / 12,
      semimonthly: annual / 24,
      biweekly: annual / 26,
      weekly,
      daily: weekly / 5,
      regularWeekly,
      overtimeWeekly,
      totalHoursPerYear: totalWeeklyHours * weeks,
      effectiveHourly: totalWeeklyHours > 0 && weeks > 0 ? annual / (totalWeeklyHours * weeks) : 0,
    };
  }

  function calculateFreelanceRate({
    targetAnnualNet,
    annualExpenses = 0,
    estimatedTaxRatePct = 25,
    billableHoursPerWeek = 25,
    workingWeeksPerYear = 48,
  }) {
    const net = nonNegative(targetAnnualNet);
    const expenses = nonNegative(annualExpenses);
    const taxPct = Math.min(80, nonNegative(estimatedTaxRatePct));
    const billableHours = nonNegative(billableHoursPerWeek);
    const weeks = Math.min(52, nonNegative(workingWeeksPerYear));

    const keepFactor = 1 - taxPct / 100;
    const grossRevenueNeeded = keepFactor > 0 ? (net + expenses) / keepFactor : 0;
    const estimatedTaxes = grossRevenueNeeded * (taxPct / 100);
    const totalBillableHours = billableHours * weeks;
    const hourlyRate = totalBillableHours > 0 ? grossRevenueNeeded / totalBillableHours : 0;

    return {
      hourlyRate,
      dayRate: hourlyRate * 8,
      weeklyRevenue: hourlyRate * billableHours,
      monthlyRevenue: grossRevenueNeeded / 12,
      grossRevenueNeeded,
      estimatedTaxes,
      totalBillableHours,
    };
  }

  function calculateTipSplit({
    billAmount,
    tipPercent = 18,
    peopleCount = 1,
    taxAmount = 0,
    tipBeforeTax = false,
  }) {
    const bill = nonNegative(billAmount);
    const pct = nonNegative(tipPercent);
    const people = Math.max(1, Math.floor(nonNegative(peopleCount) || 1));
    const tax = nonNegative(taxAmount);

    const tipBase = tipBeforeTax ? Math.max(0, bill - tax) : bill;
    const tipTotal = tipBase * (pct / 100);
    const grandTotal = bill + tipTotal;

    return {
      tipBase,
      tipTotal,
      grandTotal,
      tipPerPerson: tipTotal / people,
      totalPerPerson: grandTotal / people,
      people,
    };
  }

  function calculateCompoundInterest({
    principal = 0,
    monthlyContribution = 0,
    annualRatePct = 0,
    years = 10,
    compoundsPerYear = 12,
  }) {
    const start = nonNegative(principal);
    const monthly = nonNegative(monthlyContribution);
    const rate = nonNegative(annualRatePct) / 100;
    const totalYears = Math.min(100, Math.max(0, Math.floor(nonNegative(years))));
    const freq = Math.max(1, Math.floor(nonNegative(compoundsPerYear) || 12));

    const effectiveAnnualRate = rate > 0 ? Math.pow(1 + rate / freq, freq) - 1 : 0;
    const monthlyRate = effectiveAnnualRate > 0 ? Math.pow(1 + effectiveAnnualRate, 1 / 12) - 1 : 0;

    let balance = start;
    let totalContributed = start;
    const schedule = [];

    for (let y = 1; y <= totalYears; y += 1) {
      for (let m = 0; m < 12; m += 1) {
        balance = balance * (1 + monthlyRate) + monthly;
        totalContributed += monthly;
      }
      schedule.push({
        year: y,
        totalContributions: totalContributed,
        totalInterest: Math.max(0, balance - totalContributed),
        endingBalance: balance,
      });
    }

    const totalInterest = Math.max(0, balance - totalContributed);
    return {
      endingBalance: balance,
      totalContributions: totalContributed,
      totalInterest,
      effectiveAnnualRatePct: effectiveAnnualRate * 100,
      schedule,
    };
  }

  function calculatePercentages({
    pctOfInputPct = 20,
    pctOfInputValue = 150,
    partValue = 45,
    wholeValue = 200,
    fromValue = 80,
    toValue = 100,
    originalPrice = 100,
    discountPct = 25,
    salesTaxPct = 7,
  }) {
    const percentOfResult = (pctOfInputPct / 100) * pctOfInputValue;
    const whatPercentResult = wholeValue !== 0 ? (partValue / wholeValue) * 100 : 0;
    const changeDiff = toValue - fromValue;
    const percentChangeResult = fromValue !== 0 ? (changeDiff / Math.abs(fromValue)) * 100 : 0;

    const price = nonNegative(originalPrice);
    const discount = Math.min(100, nonNegative(discountPct));
    const taxPct = nonNegative(salesTaxPct);
    const discountSavings = price * (discount / 100);
    const salePrice = price - discountSavings;
    const salesTaxAmount = salePrice * (taxPct / 100);
    const finalPrice = salePrice + salesTaxAmount;

    return {
      percentOfResult,
      whatPercentResult,
      changeDiff,
      percentChangeResult,
      discountSavings,
      salePrice,
      salesTaxAmount,
      finalPrice,
    };
  }

  function calculateRentAffordability({
    annualGrossIncome = 60000,
    monthlyDebts = 300,
    rentRatioPct = 30,
  }) {
    const annual = nonNegative(annualGrossIncome);
    const debts = nonNegative(monthlyDebts);
    const ratio = Math.min(80, nonNegative(rentRatioPct)) / 100;
    const monthlyGross = annual / 12;

    const recommendedRent = monthlyGross * ratio;
    const conservativeRent = monthlyGross * 0.25;
    const standardThirtyRent = monthlyGross * 0.3;
    const stretchRent = monthlyGross * 0.35;
    const fortyXLandlordCap = annual / 40;
    const dtiAdjustedCap = Math.max(0, monthlyGross * 0.36 - debts);
    const remainingBeforeTax = Math.max(0, monthlyGross - recommendedRent - debts);

    return {
      monthlyGross,
      recommendedRent,
      conservativeRent,
      standardThirtyRent,
      stretchRent,
      fortyXLandlordCap,
      dtiAdjustedCap,
      remainingBeforeTax,
    };
  }

  function computeLoanPayment(principal, aprPct, months) {
    const p = nonNegative(principal);
    const m = Math.max(1, Math.floor(nonNegative(months) || 60));
    const r = nonNegative(aprPct) / 100 / 12;
    if (p === 0) {
      return { monthlyPayment: 0, totalPaid: 0, totalInterest: 0 };
    }
    const monthlyPayment =
      r === 0 ? p / m : (p * r * Math.pow(1 + r, m)) / (Math.pow(1 + r, m) - 1);
    const totalPaid = monthlyPayment * m;
    return {
      monthlyPayment,
      totalPaid,
      totalInterest: Math.max(0, totalPaid - p),
    };
  }

  function calculateAutoLoan({
    vehiclePrice = 32000,
    downPayment = 4000,
    tradeInValue = 0,
    salesTaxPct = 6.5,
    aprPct = 6.5,
    termMonths = 60,
  }) {
    const price = nonNegative(vehiclePrice);
    const upfront = nonNegative(downPayment) + nonNegative(tradeInValue);
    const salesTax = price * (nonNegative(salesTaxPct) / 100);
    const loanPrincipal = Math.max(0, price + salesTax - upfront);
    const selected = computeLoanPayment(loanPrincipal, aprPct, termMonths);

    const termComparisons = [36, 48, 60, 72].map((months) => ({
      months,
      ...computeLoanPayment(loanPrincipal, aprPct, months),
    }));

    return {
      loanPrincipal,
      salesTax,
      upfront,
      monthlyPayment: selected.monthlyPayment,
      totalPaid: selected.totalPaid,
      totalInterest: selected.totalInterest,
      totalVehicleCost: upfront + selected.totalPaid,
      termComparisons,
    };
  }

  /**
   * Safe recursive-descent math expression evaluator (no eval / Function).
   * Supports +, -, *, /, %, ^, parentheses, pi, e, and sqrt/sin/cos/tan/log/ln.
   */
  function evaluateCalcExpression(raw) {
    const normalized = String(raw || "")
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-")
      .replace(/π/g, "pi")
      .replace(/\s+/g, "");
    if (!normalized) return null;

    const tokens = [];
    let i = 0;
    while (i < normalized.length) {
      const ch = normalized[i];
      if ((ch >= "0" && ch <= "9") || ch === ".") {
        let numStr = "";
        let dots = 0;
        while (i < normalized.length && ((normalized[i] >= "0" && normalized[i] <= "9") || normalized[i] === ".")) {
          if (normalized[i] === ".") dots += 1;
          if (dots > 1) return null;
          numStr += normalized[i];
          i += 1;
        }
        const val = parseFloat(numStr);
        if (!Number.isFinite(val)) return null;
        tokens.push({ type: "num", value: val });
      } else if ((ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z")) {
        let id = "";
        while (i < normalized.length && /[a-zA-Z]/.test(normalized[i])) {
          id += normalized[i].toLowerCase();
          i += 1;
        }
        if (id === "pi") {
          tokens.push({ type: "num", value: Math.PI });
        } else if (id === "e") {
          tokens.push({ type: "num", value: Math.E });
        } else {
          tokens.push({ type: "fn", value: id });
        }
      } else if ("+-*/%^()".includes(ch)) {
        tokens.push({ type: "op", value: ch });
        i += 1;
      } else {
        return null;
      }
    }

    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseExpr() {
      let left = parseTerm();
      while (peek() && peek().type === "op" && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const right = parseTerm();
        left = op === "+" ? left + right : left - right;
      }
      return left;
    }

    function parseTerm() {
      let left = parsePower();
      while (peek() && peek().type === "op" && (peek().value === "*" || peek().value === "/" || peek().value === "%")) {
        const op = consume().value;
        const right = parsePower();
        if (op === "*") left *= right;
        else if (op === "/") {
          if (right === 0) throw new Error("Division by zero");
          left /= right;
        } else {
          if (right === 0) throw new Error("Division by zero");
          left %= right;
        }
      }
      return left;
    }

    function parsePower() {
      const base = parseUnary();
      if (peek() && peek().type === "op" && peek().value === "^") {
        consume();
        return Math.pow(base, parsePower());
      }
      return base;
    }

    function parseUnary() {
      if (peek() && peek().type === "op" && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const val = parseUnary();
        return op === "-" ? -val : val;
      }
      return parsePrimary();
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) throw new Error("Unexpected end");
      if (tok.type === "num") {
        consume();
        return tok.value;
      }
      if (tok.type === "fn") {
        consume();
        if (!peek() || peek().value !== "(") throw new Error("Expected (");
        consume();
        const arg = parseExpr();
        if (!peek() || peek().value !== ")") throw new Error("Expected )");
        consume();
        if (tok.value === "sqrt") return Math.sqrt(arg);
        if (tok.value === "sin") return Math.sin((arg * Math.PI) / 180);
        if (tok.value === "cos") return Math.cos((arg * Math.PI) / 180);
        if (tok.value === "tan") return Math.tan((arg * Math.PI) / 180);
        if (tok.value === "log") return Math.log10(arg);
        if (tok.value === "ln") return Math.log(arg);
        throw new Error("Unknown fn");
      }
      if (tok.type === "op" && tok.value === "(") {
        consume();
        const val = parseExpr();
        if (!peek() || peek().value !== ")") throw new Error("Expected )");
        consume();
        return val;
      }
      throw new Error("Unexpected token");
    }

    try {
      const result = parseExpr();
      if (pos !== tokens.length || !Number.isFinite(result)) return null;
      return Math.round(result * 1e10) / 1e10;
    } catch (_) {
      return null;
    }
  }

  function initDigitalPad() {
    const exprEl = document.getElementById("pad-expr");
    const resEl = document.getElementById("pad-result");
    const historyEl = document.getElementById("pad-history");
    const copyBtn = document.getElementById("pad-copy-btn");
    if (!exprEl || !resEl) return;

    let expr = "25 * 40 * 52";
    const history = [];

    const renderPad = () => {
      exprEl.textContent = expr || "0";
      const val = evaluateCalcExpression(expr);
      resEl.textContent = val === null ? (expr ? "…" : "0") : val.toLocaleString("en-US", { maximumFractionDigits: 8 });
      if (historyEl) {
        historyEl.innerHTML = history.length
          ? history
              .map(
                (item, idx) =>
                  `<button class="history-item" type="button" data-history-idx="${idx}">
                    <div class="h-expr">${item.expr} =</div>
                    <div class="h-res">${item.result}</div>
                  </button>`
              )
              .join("")
          : '<div class="hint">Recent calculations will appear here. Tap any item to reuse it.</div>';
      }
    };

    const appendToken = (val) => {
      if (expr === "0" && /^[0-9]$/.test(val)) {
        expr = val;
      } else {
        expr += val;
      }
      renderPad();
    };

    const padRoot = document.getElementById("digital-pad-root");
    if (padRoot) {
      padRoot.addEventListener("click", (e) => {
        const histBtn = e.target.closest("[data-history-idx]");
        if (histBtn) {
          const item = history[parseInt(histBtn.dataset.historyIdx, 10)];
          if (item) {
            expr = String(item.rawResult);
            renderPad();
          }
          return;
        }
        const keyBtn = e.target.closest("[data-pad-key]");
        if (!keyBtn) return;
        const action = keyBtn.dataset.padKey;
        if (action === "AC") {
          expr = "";
          renderPad();
        } else if (action === "BACK") {
          expr = expr.slice(0, -1);
          renderPad();
        } else if (action === "=") {
          const val = evaluateCalcExpression(expr);
          if (val !== null) {
            const formatted = val.toLocaleString("en-US", { maximumFractionDigits: 8 });
            history.unshift({ expr, result: formatted, rawResult: val });
            if (history.length > 6) history.pop();
            expr = String(val);
            renderPad();
          }
        } else if (action === "SQ") {
          const val = evaluateCalcExpression(expr);
          if (val !== null) {
            expr = String(Math.round(val * val * 1e10) / 1e10);
            renderPad();
          }
        } else if (action === "INV") {
          const val = evaluateCalcExpression(expr);
          if (val !== null && val !== 0) {
            expr = String(Math.round((1 / val) * 1e10) / 1e10);
            renderPad();
          }
        } else if (action === "NEG") {
          const val = evaluateCalcExpression(expr);
          if (val !== null) {
            expr = String(-val);
            renderPad();
          }
        } else {
          appendToken(action);
        }
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        window.CalcCommon.copySummary(resEl.textContent, copyBtn);
      });
    }

    renderPad();
  }

  // Browser DOM Initializers
  function initCalculatorByType(calcType) {
    if (typeof document === "undefined" || typeof window === "undefined" || !window.CalcCommon) {
      return;
    }

    const { formatUSD, formatCompactUSD, formatNumber, readNumber, setText, renderDonutChart, renderGrowthChart, bindCalculator } =
      window.CalcCommon;

    if (calcType === "digital-pad") {
      initDigitalPad();
    } else if (calcType === "hourly-to-salary") {
      bindCalculator({
        inputIds: ["hourlyRate", "hoursPerWeek", "weeksPerYear", "overtimeHours", "overtimeMultiplier"],
        defaults: {
          hourlyRate: 25,
          hoursPerWeek: 40,
          weeksPerYear: 52,
          overtimeHours: 0,
          overtimeMultiplier: 1.5,
        },
        resetBtnId: "reset-btn",
        copyBtnId: "copy-btn",
        onRender: () => {
          const hourlyRate = readNumber("hourlyRate", 0);
          const hoursPerWeek = readNumber("hoursPerWeek", 40);
          const weeksPerYear = readNumber("weeksPerYear", 52);
          const overtimeHoursPerWeek = readNumber("overtimeHours", 0);
          const overtimeMultiplier = readNumber("overtimeMultiplier", 1.5);

          const res = calculateHourlyToSalary({
            hourlyRate,
            hoursPerWeek,
            weeksPerYear,
            overtimeHoursPerWeek,
            overtimeMultiplier,
          });

          setText("out-annual", formatUSD(res.annual));
          setText("out-monthly", formatUSD(res.monthly));
          setText("out-biweekly", formatUSD(res.biweekly));
          setText("out-semimonthly", formatUSD(res.semimonthly));
          setText("out-weekly", formatUSD(res.weekly));
          setText("out-daily", formatUSD(res.daily));
          setText("out-hours", `${formatNumber(res.totalHoursPerYear, 0)} hrs/yr`);
          setText("out-effective", `${formatUSD(res.effectiveHourly)}/hr`);

          const annualReg = res.regularWeekly * weeksPerYear;
          const annualOT = res.overtimeWeekly * weeksPerYear;
          renderDonutChart(
            "donut-chart",
            [
              { label: "Regular Pay", value: annualReg, color: "var(--accent)" },
              { label: "Overtime Pay", value: annualOT, color: "var(--primary)" },
            ],
            "Annual Gross",
            formatCompactUSD(res.annual)
          );

          return `Hourly to Salary Estimate: ${formatUSD(hourlyRate)}/hr (${hoursPerWeek} hrs/wk, ${weeksPerYear} wks/yr) = ${formatUSD(res.annual)}/year | ${formatUSD(res.monthly)}/month | ${formatUSD(res.biweekly)} bi-weekly.`;
        },
      });
    } else if (calcType === "freelance-rate") {
      bindCalculator({
        inputIds: ["targetNet", "annualExpenses", "taxRate", "billableHours", "workingWeeks"],
        defaults: {
          targetNet: 75000,
          annualExpenses: 6000,
          taxRate: 25,
          billableHours: 25,
          workingWeeks: 48,
        },
        resetBtnId: "reset-btn",
        copyBtnId: "copy-btn",
        onRender: () => {
          const targetAnnualNet = readNumber("targetNet", 0);
          const annualExpenses = readNumber("annualExpenses", 0);
          const estimatedTaxRatePct = readNumber("taxRate", 25);
          const billableHoursPerWeek = readNumber("billableHours", 25);
          const workingWeeksPerYear = readNumber("workingWeeks", 48);

          const res = calculateFreelanceRate({
            targetAnnualNet,
            annualExpenses,
            estimatedTaxRatePct,
            billableHoursPerWeek,
            workingWeeksPerYear,
          });

          setText("out-hourly", `${formatUSD(res.hourlyRate)}/hr`);
          setText("out-day", formatUSD(res.dayRate));
          setText("out-weekly", formatUSD(res.weeklyRevenue));
          setText("out-monthly", formatUSD(res.monthlyRevenue));
          setText("out-gross", formatUSD(res.grossRevenueNeeded));
          setText("out-taxes", formatUSD(res.estimatedTaxes));
          setText("out-hours", `${formatNumber(res.totalBillableHours, 0)} hrs`);

          renderDonutChart(
            "donut-chart",
            [
              { label: "Take-Home Net", value: targetAnnualNet, color: "var(--primary)" },
              { label: "Tax Reserve", value: res.estimatedTaxes, color: "var(--accent-2)" },
              { label: "Business Expenses", value: annualExpenses, color: "var(--accent)" },
            ],
            "Gross Target",
            formatCompactUSD(res.grossRevenueNeeded)
          );

          return `Freelance Rate Target: ${formatUSD(res.hourlyRate)}/hr (${formatUSD(res.dayRate)}/day) to net ${formatUSD(targetAnnualNet)}/yr across ${formatNumber(res.totalBillableHours, 0)} billable hours.`;
        },
      });
    } else if (calcType === "tip-calculator") {
      bindCalculator({
        inputIds: ["billAmount", "tipPercent", "peopleCount", "taxAmount", "tipBeforeTax"],
        defaults: {
          billAmount: 85,
          tipPercent: 18,
          peopleCount: 2,
          taxAmount: 6,
          tipBeforeTax: false,
        },
        resetBtnId: "reset-btn",
        copyBtnId: "copy-btn",
        onRender: () => {
          const billAmount = readNumber("billAmount", 0);
          const tipPercent = readNumber("tipPercent", 0);
          const peopleCount = readNumber("peopleCount", 1);
          const taxAmount = readNumber("taxAmount", 0);
          const beforeTaxEl = document.getElementById("tipBeforeTax");
          const tipBeforeTax = beforeTaxEl ? beforeTaxEl.checked : false;

          const res = calculateTipSplit({
            billAmount,
            tipPercent,
            peopleCount,
            taxAmount,
            tipBeforeTax,
          });

          setText("out-per-person", formatUSD(res.totalPerPerson));
          setText("out-tip-person", formatUSD(res.tipPerPerson));
          setText("out-tip-total", formatUSD(res.tipTotal));
          setText("out-grand-total", formatUSD(res.grandTotal));
          setText("out-tip-base", formatUSD(res.tipBase));

          renderDonutChart(
            "donut-chart",
            [
              { label: "Bill Amount", value: billAmount, color: "var(--accent)" },
              { label: "Total Tip", value: res.tipTotal, color: "var(--primary)" },
            ],
            "Per Person",
            formatUSD(res.totalPerPerson)
          );

          return `Tip Split: Bill ${formatUSD(billAmount)} + ${formatNumber(tipPercent, 1)}% tip (${formatUSD(res.tipTotal)}) = ${formatUSD(res.grandTotal)} total (${formatUSD(res.totalPerPerson)} per person for ${res.people}).`;
        },
      });
    } else if (calcType === "compound-interest") {
      bindCalculator({
        inputIds: ["principal", "monthlyContribution", "annualRate", "years", "compoundFreq"],
        defaults: {
          principal: 5000,
          monthlyContribution: 300,
          annualRate: 7,
          years: 10,
          compoundFreq: 12,
        },
        resetBtnId: "reset-btn",
        copyBtnId: "copy-btn",
        onRender: () => {
          const principal = readNumber("principal", 0);
          const monthlyContribution = readNumber("monthlyContribution", 0);
          const annualRatePct = readNumber("annualRate", 0);
          const years = readNumber("years", 1);
          const compoundsPerYear = readNumber("compoundFreq", 12);

          const res = calculateCompoundInterest({
            principal,
            monthlyContribution,
            annualRatePct,
            years,
            compoundsPerYear,
          });

          setText("out-balance", formatUSD(res.endingBalance));
          setText("out-contributions", formatUSD(res.totalContributions));
          setText("out-interest", formatUSD(res.totalInterest));
          setText("out-apy", `${formatNumber(res.effectiveAnnualRatePct, 2)}% APY`);
          setText(
            "out-double-years",
            annualRatePct > 0 ? `${formatNumber(72 / annualRatePct, 1)} yrs` : "—"
          );

          const contribPct = res.endingBalance > 0 ? (res.totalContributions / res.endingBalance) * 100 : 100;
          const interestPct = Math.max(0, 100 - contribPct);
          const barContrib = document.getElementById("bar-contrib");
          const barInterest = document.getElementById("bar-interest");
          if (barContrib) barContrib.style.width = `${contribPct.toFixed(1)}%`;
          if (barInterest) barInterest.style.width = `${interestPct.toFixed(1)}%`;

          renderDonutChart(
            "donut-chart",
            [
              { label: "Initial Deposit", value: Math.min(principal, res.totalContributions), color: "var(--accent-2)" },
              { label: "Monthly Deposits", value: Math.max(0, res.totalContributions - principal), color: "var(--accent)" },
              { label: "Interest Earned", value: res.totalInterest, color: "var(--primary)" },
            ],
            "Future Value",
            formatCompactUSD(res.endingBalance)
          );
          renderGrowthChart("growth-chart", res.schedule);

          const tbody = document.getElementById("schedule-body");
          if (tbody) {
            tbody.innerHTML = res.schedule
              .map(
                (row) => `<tr>
                  <td>Year ${row.year}</td>
                  <td>${formatUSD(row.totalContributions)}</td>
                  <td>${formatUSD(row.totalInterest)}</td>
                  <td><strong>${formatUSD(row.endingBalance)}</strong></td>
                </tr>`
              )
              .join("");
          }

          return `Compound Savings (${years} yrs @ ${annualRatePct}%): Ending Balance ${formatUSD(res.endingBalance)} | Contributions ${formatUSD(res.totalContributions)} | Interest Earned ${formatUSD(res.totalInterest)}.`;
        },
      });
    } else if (calcType === "percentage-calculator") {
      bindCalculator({
        inputIds: [
          "pctOfPct",
          "pctOfVal",
          "partVal",
          "wholeVal",
          "fromVal",
          "toVal",
          "origPrice",
          "discountPct",
          "salesTaxPct",
        ],
        defaults: {
          pctOfPct: 20,
          pctOfVal: 150,
          partVal: 45,
          wholeVal: 200,
          fromVal: 80,
          toVal: 100,
          origPrice: 120,
          discountPct: 25,
          salesTaxPct: 7.5,
        },
        resetBtnId: "reset-btn",
        copyBtnId: "copy-btn",
        onRender: () => {
          const pctOfInputPct = readNumber("pctOfPct", 0, true);
          const pctOfInputValue = readNumber("pctOfVal", 0, true);
          const partValue = readNumber("partVal", 0, true);
          const wholeValue = readNumber("wholeVal", 0, true);
          const fromValue = readNumber("fromVal", 0, true);
          const toValue = readNumber("toVal", 0, true);
          const originalPrice = readNumber("origPrice", 0);
          const discountPct = readNumber("discountPct", 0);
          const salesTaxPct = readNumber("salesTaxPct", 0);

          const res = calculatePercentages({
            pctOfInputPct,
            pctOfInputValue,
            partValue,
            wholeValue,
            fromValue,
            toValue,
            originalPrice,
            discountPct,
            salesTaxPct,
          });

          setText("out-pct-of", formatNumber(res.percentOfResult, 2));
          setText("out-what-pct", `${formatNumber(res.whatPercentResult, 2)}%`);
          const sign = res.percentChangeResult > 0 ? "+" : "";
          setText(
            "out-pct-change",
            `${sign}${formatNumber(res.percentChangeResult, 2)}% (${sign}${formatNumber(res.changeDiff, 2)})`
          );
          setText("out-sale-price", formatUSD(res.salePrice));
          setText("out-savings", formatUSD(res.discountSavings));
          setText("out-tax", formatUSD(res.salesTaxAmount));
          setText("out-final-price", formatUSD(res.finalPrice));

          return `Discount Check: ${formatUSD(originalPrice)} with ${discountPct}% off = ${formatUSD(res.salePrice)} (+ ${formatUSD(res.salesTaxAmount)} tax = ${formatUSD(res.finalPrice)}).`;
        },
      });
    } else if (calcType === "rent-affordability") {
      bindCalculator({
        inputIds: ["annualIncome", "monthlyDebts", "rentRatio"],
        defaults: {
          annualIncome: 65000,
          monthlyDebts: 350,
          rentRatio: 30,
        },
        resetBtnId: "reset-btn",
        copyBtnId: "copy-btn",
        onRender: () => {
          const annualGrossIncome = readNumber("annualIncome", 0);
          const monthlyDebts = readNumber("monthlyDebts", 0);
          const rentRatioPct = readNumber("rentRatio", 30);

          const res = calculateRentAffordability({
            annualGrossIncome,
            monthlyDebts,
            rentRatioPct,
          });

          setText("out-max-rent", `${formatUSD(res.recommendedRent)}/mo`);
          setText("out-monthly-gross", formatUSD(res.monthlyGross));
          setText("out-conservative", formatUSD(res.conservativeRent));
          setText("out-40x", formatUSD(res.fortyXLandlordCap));
          setText("out-dti", formatUSD(res.dtiAdjustedCap));
          setText("out-remaining", formatUSD(res.remainingBeforeTax));

          renderDonutChart(
            "donut-chart",
            [
              { label: "Target Rent", value: res.recommendedRent, color: "var(--primary)" },
              { label: "Monthly Debts", value: monthlyDebts, color: "var(--accent-2)" },
              { label: "Remaining Gross", value: res.remainingBeforeTax, color: "var(--accent)" },
            ],
            "Monthly Gross",
            formatCompactUSD(res.monthlyGross)
          );

          return `Rent Budget (${rentRatioPct}% of ${formatUSD(annualGrossIncome)}/yr): Up to ${formatUSD(res.recommendedRent)}/mo | 40x Landlord Cap: ${formatUSD(res.fortyXLandlordCap)}/mo | Debt-Adjusted 36% Cap: ${formatUSD(res.dtiAdjustedCap)}/mo.`;
        },
      });
    } else if (calcType === "auto-loan") {
      bindCalculator({
        inputIds: ["vehiclePrice", "downPayment", "tradeIn", "salesTaxPct", "aprPct", "loanTerm"],
        defaults: {
          vehiclePrice: 32000,
          downPayment: 4000,
          tradeIn: 0,
          salesTaxPct: 6.5,
          aprPct: 6.5,
          loanTerm: 60,
        },
        resetBtnId: "reset-btn",
        copyBtnId: "copy-btn",
        onRender: () => {
          const vehiclePrice = readNumber("vehiclePrice", 0);
          const downPayment = readNumber("downPayment", 0);
          const tradeInValue = readNumber("tradeIn", 0);
          const salesTaxPct = readNumber("salesTaxPct", 0);
          const aprPct = readNumber("aprPct", 0);
          const termMonths = readNumber("loanTerm", 60);

          const res = calculateAutoLoan({
            vehiclePrice,
            downPayment,
            tradeInValue,
            salesTaxPct,
            aprPct,
            termMonths,
          });

          setText("out-monthly-payment", `${formatUSD(res.monthlyPayment)}/mo`);
          setText("out-loan-amount", formatUSD(res.loanPrincipal));
          setText("out-total-interest", formatUSD(res.totalInterest));
          setText("out-sales-tax", formatUSD(res.salesTax));
          setText("out-total-cost", formatUSD(res.totalVehicleCost));

          const principalPct = res.totalPaid > 0 ? (res.loanPrincipal / res.totalPaid) * 100 : 100;
          const interestPct = Math.max(0, 100 - principalPct);
          const barPrincipal = document.getElementById("bar-loan-principal");
          const barInterest = document.getElementById("bar-loan-interest");
          if (barPrincipal) barPrincipal.style.width = `${principalPct.toFixed(1)}%`;
          if (barInterest) barInterest.style.width = `${interestPct.toFixed(1)}%`;

          renderDonutChart(
            "donut-chart",
            [
              { label: "Loan Principal", value: res.loanPrincipal, color: "var(--accent)" },
              { label: "Total Interest", value: res.totalInterest, color: "var(--primary)" },
              { label: "Upfront Down/Trade", value: res.upfront, color: "var(--accent-2)" },
            ],
            "All-In Cost",
            formatCompactUSD(res.totalVehicleCost)
          );

          const tbody = document.getElementById("loan-comparison-body");
          if (tbody) {
            tbody.innerHTML = res.termComparisons
              .map(
                (row) => `<tr>
                  <td>${row.months} months (${row.months / 12} yrs)</td>
                  <td><strong>${formatUSD(row.monthlyPayment)}/mo</strong></td>
                  <td>${formatUSD(row.totalInterest)}</td>
                  <td>${formatUSD(row.totalPaid)}</td>
                </tr>`
              )
              .join("");
          }

          return `Auto Loan (${termMonths} mo @ ${aprPct}% APR): ${formatUSD(res.monthlyPayment)}/mo on ${formatUSD(res.loanPrincipal)} financed (Total Interest: ${formatUSD(res.totalInterest)}).`;
        },
      });
    }
  }

  function initBrowserPage() {
    if (typeof document === "undefined") return;
    const calcType = document.body.dataset.calc;
    if (calcType && calcType !== "hub") {
      initCalculatorByType(calcType);
    }
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", initBrowserPage);
  }

  return {
    calculateHourlyToSalary,
    calculateFreelanceRate,
    calculateTipSplit,
    calculateCompoundInterest,
    calculatePercentages,
    calculateRentAffordability,
    calculateAutoLoan,
    evaluateCalcExpression,
    initCalculatorByType,
  };
});
