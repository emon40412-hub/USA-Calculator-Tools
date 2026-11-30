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

  // Browser DOM Initializers
  function initBrowserPage() {
    if (typeof document === "undefined" || typeof window === "undefined" || !window.CalcCommon) {
      return;
    }

    const { formatUSD, formatNumber, readNumber, setText, bindCalculator } = window.CalcCommon;
    const calcType = document.body.dataset.calc;

    if (calcType === "hourly-to-salary") {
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
  };
});
