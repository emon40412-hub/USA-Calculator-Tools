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
   * 2026 IRS Rev. Proc. 2025-32 Federal Income Tax Brackets & Standard Deductions
   * plus 2026 OASDI Social Security wage base ($184,500) and Medicare.
   */
  const TAX_2026 = {
    single: {
      standardDeduction: 16100,
      addlMedicareThreshold: 200000,
      brackets: [
        [12400, 0.10],
        [50400, 0.12],
        [105700, 0.22],
        [201775, 0.24],
        [256225, 0.32],
        [640600, 0.35],
        [Infinity, 0.37],
      ],
    },
    married: {
      standardDeduction: 32200,
      addlMedicareThreshold: 250000,
      brackets: [
        [24800, 0.10],
        [100800, 0.12],
        [211400, 0.22],
        [403550, 0.24],
        [512450, 0.32],
        [768700, 0.35],
        [Infinity, 0.37],
      ],
    },
    hoh: {
      standardDeduction: 24150,
      addlMedicareThreshold: 200000,
      brackets: [
        [17700, 0.10],
        [67450, 0.12],
        [105700, 0.22],
        [201750, 0.24],
        [256200, 0.32],
        [640600, 0.35],
        [Infinity, 0.37],
      ],
    },
  };

  function calculateTakeHomePay({
    annualGross = 75000,
    filingStatus = "single",
    stateTaxPct = 4.5,
    preTax401kPct = 5,
    healthInsuranceAnnual = 1800,
  }) {
    const gross = nonNegative(annualGross);
    const status = TAX_2026[filingStatus] ? filingStatus : "single";
    const config = TAX_2026[status];
    const stateRate = Math.min(20, nonNegative(stateTaxPct)) / 100;

    // Pre-tax 401(k) capped at 2026 IRS elective deferral limit ($24,500)
    const raw401k = gross * (Math.min(100, nonNegative(preTax401kPct)) / 100);
    const preTax401k = Math.min(24500, raw401k, gross);
    const preTaxHealth = Math.min(nonNegative(healthInsuranceAnnual), Math.max(0, gross - preTax401k));

    // Federal taxable income reduces by pre-tax deductions + 2026 standard deduction
    const federalTaxable = Math.max(0, gross - preTax401k - preTaxHealth - config.standardDeduction);
    let federalTax = 0;
    let prevCap = 0;
    let marginalRatePct = 10;

    for (const [cap, rate] of config.brackets) {
      if (federalTaxable <= prevCap) break;
      const slice = Math.min(federalTaxable, cap) - prevCap;
      federalTax += slice * rate;
      marginalRatePct = rate * 100;
      prevCap = cap;
    }

    // FICA applies to gross minus Sec. 125 health premiums (401k remains subject to FICA)
    const ficaWages = Math.max(0, gross - preTaxHealth);
    const socialSecurityTax = Math.min(ficaWages, 184500) * 0.062;
    const medicareBase = ficaWages * 0.0145;
    const addlMedicare = Math.max(0, ficaWages - config.addlMedicareThreshold) * 0.009;
    const ficaTax = socialSecurityTax + medicareBase + addlMedicare;

    const stateTaxable = Math.max(0, gross - preTax401k - preTaxHealth);
    const stateTax = stateTaxable * stateRate;

    const totalTaxes = federalTax + ficaTax + stateTax;
    const annualNet = Math.max(0, gross - totalTaxes - preTax401k - preTaxHealth);
    const effectiveTaxRatePct = gross > 0 ? (totalTaxes / gross) * 100 : 0;

    return {
      annualGross: gross,
      annualNet,
      monthlyNet: annualNet / 12,
      biweeklyNet: annualNet / 26,
      weeklyNet: annualNet / 52,
      federalTax,
      socialSecurityTax,
      medicareTax: medicareBase + addlMedicare,
      ficaTax,
      stateTax,
      totalTaxes,
      preTax401k,
      preTaxHealth,
      federalTaxable,
      standardDeduction: config.standardDeduction,
      effectiveTaxRatePct,
      marginalRatePct: federalTaxable > 0 ? marginalRatePct : 0,
    };
  }

  function calculateMortgage({
    homePrice = 420000,
    downPaymentPct = 20,
    interestRatePct = 6.5,
    termYears = 30,
    propertyTaxAnnual = 4800,
    homeInsuranceAnnual = 1600,
    hoaMonthly = 0,
  }) {
    const price = nonNegative(homePrice);
    const downPct = Math.min(95, nonNegative(downPaymentPct));
    const downPayment = price * (downPct / 100);
    const loanPrincipal = Math.max(0, price - downPayment);
    const years = Math.max(1, Math.min(50, Math.floor(nonNegative(termYears) || 30)));
    const months = years * 12;
    const pi = computeLoanPayment(loanPrincipal, interestRatePct, months);

    const monthlyPropertyTax = nonNegative(propertyTaxAnnual) / 12;
    const monthlyInsurance = nonNegative(homeInsuranceAnnual) / 12;
    const monthlyHoa = nonNegative(hoaMonthly);
    // Conventional PMI (~0.55% annually) typically applies when down payment < 20%
    const monthlyPmi = downPct < 20 && loanPrincipal > 0 ? (loanPrincipal * 0.0055) / 12 : 0;
    const totalMonthly = pi.monthlyPayment + monthlyPropertyTax + monthlyInsurance + monthlyHoa + monthlyPmi;

    // Year-by-year amortization summary
    const r = nonNegative(interestRatePct) / 100 / 12;
    let balance = loanPrincipal;
    const schedule = [];
    for (let y = 1; y <= years; y += 1) {
      let yearlyPrincipal = 0;
      let yearlyInterest = 0;
      for (let m = 0; m < 12; m += 1) {
        if (balance <= 0) break;
        const interest = balance * r;
        const principalPaid = Math.min(balance, Math.max(0, pi.monthlyPayment - interest));
        balance = Math.max(0, balance - principalPaid);
        yearlyPrincipal += principalPaid;
        yearlyInterest += interest;
      }
      schedule.push({
        year: y,
        principalPaid: yearlyPrincipal,
        interestPaid: yearlyInterest,
        endingBalance: balance,
      });
    }

    const termComparisons = [15, 20, 30].map((yr) => {
      const calc = computeLoanPayment(loanPrincipal, interestRatePct, yr * 12);
      return {
        years: yr,
        monthlyPI: calc.monthlyPayment,
        totalMonthly: calc.monthlyPayment + monthlyPropertyTax + monthlyInsurance + monthlyHoa + monthlyPmi,
        totalInterest: calc.totalInterest,
      };
    });

    return {
      downPayment,
      loanPrincipal,
      ltvPct: price > 0 ? (loanPrincipal / price) * 100 : 0,
      monthlyPI: pi.monthlyPayment,
      monthlyPropertyTax,
      monthlyInsurance,
      monthlyHoa,
      monthlyPmi,
      totalMonthly,
      totalInterest: pi.totalInterest,
      totalLoanPaid: pi.totalPaid,
      schedule,
      termComparisons,
    };
  }

  function calculate401k({
    currentAge = 30,
    retirementAge = 65,
    currentBalance = 25000,
    annualSalary = 80000,
    contributionPct = 8,
    employerMatchPct = 4,
    annualReturnPct = 7,
  }) {
    const startAge = Math.min(80, Math.max(18, Math.floor(nonNegative(currentAge) || 30)));
    const endAge = Math.min(85, Math.max(startAge + 1, Math.floor(nonNegative(retirementAge) || 65)));
    const years = endAge - startAge;
    const salary = nonNegative(annualSalary);
    const rawEmployeeAnnual = salary * (Math.min(100, nonNegative(contributionPct)) / 100);
    // Respect 2026 IRS elective deferral limit ($24,500 base; +$8,000 catch-up at 50+)
    const employeeCap = startAge >= 50 ? 32500 : 24500;
    const employeeAnnual = Math.min(employeeCap, rawEmployeeAnnual);
    const matchAnnual = salary * (Math.min(100, nonNegative(employerMatchPct)) / 100);
    const monthlyEmployee = employeeAnnual / 12;
    const monthlyMatch = matchAnnual / 12;
    const monthlyRate = Math.pow(1 + nonNegative(annualReturnPct) / 100, 1 / 12) - 1;

    let balance = nonNegative(currentBalance);
    let totalEmployee = balance;
    let totalMatch = 0;
    const schedule = [];

    for (let y = 1; y <= years; y += 1) {
      for (let m = 0; m < 12; m += 1) {
        balance = balance * (1 + monthlyRate) + monthlyEmployee + monthlyMatch;
        totalEmployee += monthlyEmployee;
        totalMatch += monthlyMatch;
      }
      schedule.push({
        year: y,
        age: startAge + y,
        totalContributions: totalEmployee + totalMatch,
        totalInterest: Math.max(0, balance - totalEmployee - totalMatch),
        endingBalance: balance,
      });
    }

    const totalContributions = totalEmployee + totalMatch;
    const totalGrowth = Math.max(0, balance - totalContributions);

    return {
      years,
      endingBalance: balance,
      totalEmployee,
      totalMatch,
      totalContributions,
      totalGrowth,
      annualSafeWithdrawal4Pct: balance * 0.04,
      monthlySafeWithdrawal4Pct: (balance * 0.04) / 12,
      employeeAnnual,
      matchAnnual,
      schedule,
    };
  }

  function simulateDebtSchedule(balance, aprPct, payment) {
    const monthlyRate = nonNegative(aprPct) / 100 / 12;
    let bal = nonNegative(balance);
    if (bal === 0) {
      return { months: 0, totalInterest: 0, totalPaid: 0, viable: true, schedule: [] };
    }
    const firstInterest = bal * monthlyRate;
    if (payment <= firstInterest && monthlyRate > 0) {
      return { months: Infinity, totalInterest: Infinity, totalPaid: Infinity, viable: false, schedule: [] };
    }
    let months = 0;
    let totalInterest = 0;
    let totalPaid = 0;
    const schedule = [];
    const maxMonths = 600;

    while (bal > 0.005 && months < maxMonths) {
      months += 1;
      const interest = bal * monthlyRate;
      const actualPay = Math.min(bal + interest, payment);
      const principalPaid = actualPay - interest;
      bal = Math.max(0, bal - principalPaid);
      totalInterest += interest;
      totalPaid += actualPay;
      if (months <= 24 || months % 6 === 0 || bal <= 0.005) {
        schedule.push({
          month: months,
          payment: actualPay,
          principalPaid,
          interest,
          endingBalance: bal,
        });
      }
    }

    return { months, totalInterest, totalPaid, viable: true, schedule };
  }

  function calculateDebtPayoff({
    balance = 8500,
    aprPct = 21.99,
    monthlyPayment = 260,
    extraPayment = 100,
  }) {
    const bal = nonNegative(balance);
    const basePay = nonNegative(monthlyPayment);
    const extra = nonNegative(extraPayment);
    const base = simulateDebtSchedule(bal, aprPct, basePay);
    const boosted = simulateDebtSchedule(bal, aprPct, basePay + extra);

    const monthsSaved =
      base.viable && boosted.viable && Number.isFinite(base.months) && Number.isFinite(boosted.months)
        ? Math.max(0, base.months - boosted.months)
        : 0;
    const interestSaved =
      base.viable && boosted.viable && Number.isFinite(base.totalInterest) && Number.isFinite(boosted.totalInterest)
        ? Math.max(0, base.totalInterest - boosted.totalInterest)
        : 0;

    return {
      balance: bal,
      combinedPayment: basePay + extra,
      base,
      boosted,
      monthsSaved,
      interestSaved,
    };
  }

  /**
   * 2026 U.S. State Individual Income Tax reference rates:
   * exact 2026 flat rates, 0% for no-wage-tax states, and approximate effective rates for graduated states.
   */
  const US_STATES_2026 = [
    { code: "AVG", name: "U.S. Average (~4.5% eff.)", type: "est", ratePct: 4.5, note: "National planning estimate" },
    { code: "AL", name: "Alabama", type: "graduated", ratePct: 4.2, note: "Graduated 2%–5% brackets" },
    { code: "AK", name: "Alaska", type: "none", ratePct: 0, note: "0% state wage income tax" },
    { code: "AZ", name: "Arizona", type: "flat", ratePct: 2.5, note: "2026 flat 2.5% rate" },
    { code: "AR", name: "Arkansas", type: "graduated", ratePct: 3.7, note: "Graduated up to 3.9%" },
    { code: "CA", name: "California", type: "graduated", ratePct: 7.2, note: "Graduated 1%–13.3% (high earner surtax)" },
    { code: "CO", name: "Colorado", type: "flat", ratePct: 4.4, note: "2026 flat 4.4% rate" },
    { code: "CT", name: "Connecticut", type: "graduated", ratePct: 5.1, note: "Graduated 2%–6.99%" },
    { code: "DE", name: "Delaware", type: "graduated", ratePct: 5.2, note: "Graduated 2.2%–6.6%" },
    { code: "DC", name: "District of Columbia", type: "graduated", ratePct: 6.8, note: "Graduated 4%–10.75%" },
    { code: "FL", name: "Florida", type: "none", ratePct: 0, note: "0% state wage income tax" },
    { code: "GA", name: "Georgia", type: "flat", ratePct: 4.99, note: "2026 flat 4.99% rate" },
    { code: "HI", name: "Hawaii", type: "graduated", ratePct: 7.4, note: "Graduated 1.4%–11%" },
    { code: "ID", name: "Idaho", type: "flat", ratePct: 5.3, note: "2026 flat 5.3% rate" },
    { code: "IL", name: "Illinois", type: "flat", ratePct: 4.95, note: "2026 flat 4.95% rate" },
    { code: "IN", name: "Indiana", type: "flat", ratePct: 2.95, note: "2026 flat 2.95% rate" },
    { code: "IA", name: "Iowa", type: "flat", ratePct: 3.8, note: "2026 flat 3.8% rate" },
    { code: "KS", name: "Kansas", type: "graduated", ratePct: 4.9, note: "Graduated up to 5.58%" },
    { code: "KY", name: "Kentucky", type: "flat", ratePct: 3.5, note: "2026 flat 3.5% rate" },
    { code: "LA", name: "Louisiana", type: "flat", ratePct: 3.0, note: "2026 flat 3.0% rate" },
    { code: "ME", name: "Maine", type: "graduated", ratePct: 5.8, note: "Graduated 5.8%–7.15%" },
    { code: "MD", name: "Maryland", type: "graduated", ratePct: 4.8, note: "Graduated 2%–5.75% (+ local tax)" },
    { code: "MA", name: "Massachusetts", type: "flat", ratePct: 5.0, note: "2026 flat 5.0% (+4% over $1M)" },
    { code: "MI", name: "Michigan", type: "flat", ratePct: 4.25, note: "2026 flat 4.25% rate" },
    { code: "MN", name: "Minnesota", type: "graduated", ratePct: 6.4, note: "Graduated 5.35%–9.85%" },
    { code: "MS", name: "Mississippi", type: "flat", ratePct: 4.0, note: "2026 flat 4.0% above exemption" },
    { code: "MO", name: "Missouri", type: "graduated", ratePct: 4.2, note: "Graduated up to 4.7%" },
    { code: "MT", name: "Montana", type: "graduated", ratePct: 5.0, note: "Graduated 4.7%–5.9%" },
    { code: "NE", name: "Nebraska", type: "graduated", ratePct: 4.5, note: "Graduated up to ~4.55%" },
    { code: "NV", name: "Nevada", type: "none", ratePct: 0, note: "0% state wage income tax" },
    { code: "NH", name: "New Hampshire", type: "none", ratePct: 0, note: "0% state wage & I&D income tax" },
    { code: "NJ", name: "New Jersey", type: "graduated", ratePct: 5.6, note: "Graduated 1.4%–10.75%" },
    { code: "NM", name: "New Mexico", type: "graduated", ratePct: 4.5, note: "Graduated 1.7%–5.9%" },
    { code: "NY", name: "New York", type: "graduated", ratePct: 6.0, note: "Graduated 4%–10.9% (excl. NYC)" },
    { code: "NC", name: "North Carolina", type: "flat", ratePct: 3.99, note: "2026 flat 3.99% rate" },
    { code: "ND", name: "North Dakota", type: "graduated", ratePct: 1.8, note: "Low graduated 0%–2.5%" },
    { code: "OH", name: "Ohio", type: "flat", ratePct: 2.75, note: "2026 flat 2.75% rate" },
    { code: "OK", name: "Oklahoma", type: "graduated", ratePct: 4.2, note: "Graduated up to 4.75%" },
    { code: "OR", name: "Oregon", type: "graduated", ratePct: 7.9, note: "Graduated 4.75%–9.9%" },
    { code: "PA", name: "Pennsylvania", type: "flat", ratePct: 3.07, note: "2026 flat 3.07% rate" },
    { code: "RI", name: "Rhode Island", type: "graduated", ratePct: 4.4, note: "Graduated 3.75%–5.99%" },
    { code: "SC", name: "South Carolina", type: "graduated", ratePct: 5.2, note: "Graduated 0%–6.2%" },
    { code: "SD", name: "South Dakota", type: "none", ratePct: 0, note: "0% state wage income tax" },
    { code: "TN", name: "Tennessee", type: "none", ratePct: 0, note: "0% state wage income tax" },
    { code: "TX", name: "Texas", type: "none", ratePct: 0, note: "0% state wage income tax" },
    { code: "UT", name: "Utah", type: "flat", ratePct: 4.45, note: "2026 flat 4.45% rate" },
    { code: "VT", name: "Vermont", type: "graduated", ratePct: 5.6, note: "Graduated 3.35%–8.75%" },
    { code: "VA", name: "Virginia", type: "graduated", ratePct: 5.0, note: "Graduated 2%–5.75%" },
    { code: "WA", name: "Washington", type: "none", ratePct: 0, note: "0% state wage tax (high cap-gains only)" },
    { code: "WV", name: "West Virginia", type: "graduated", ratePct: 4.4, note: "Graduated up to ~4.82%" },
    { code: "WI", name: "Wisconsin", type: "graduated", ratePct: 5.1, note: "Graduated 3.5%–7.65%" },
    { code: "WY", name: "Wyoming", type: "none", ratePct: 0, note: "0% state wage income tax" },
  ];

  function calculateCDAndHYSA({
    deposit = 10000,
    monthlyAddition = 250,
    apyPct = 4.5,
    termMonths = 12,
    taxBracketPct = 22,
  }) {
    const start = nonNegative(deposit);
    const monthly = nonNegative(monthlyAddition);
    const apy = nonNegative(apyPct) / 100;
    const months = Math.max(1, Math.min(360, Math.floor(nonNegative(termMonths) || 12)));
    const taxRate = Math.min(60, nonNegative(taxBracketPct)) / 100;
    const monthlyRate = apy > 0 ? Math.pow(1 + apy, 1 / 12) - 1 : 0;

    let balance = start;
    let totalDeposited = start;
    const schedule = [];

    for (let m = 1; m <= months; m += 1) {
      balance = balance * (1 + monthlyRate) + monthly;
      totalDeposited += monthly;
      if (months <= 24 || m % 3 === 0 || m === months) {
        schedule.push({
          month: m,
          totalDeposited,
          totalInterest: Math.max(0, balance - totalDeposited),
          endingBalance: balance,
        });
      }
    }

    const grossInterest = Math.max(0, balance - totalDeposited);
    const estimatedTaxes = grossInterest * taxRate;
    const netInterest = Math.max(0, grossInterest - estimatedTaxes);
    const afterTaxBalance = totalDeposited + netInterest;

    const termComparisons = [6, 12, 24, 36, 60].map((tm) => {
      let b = start;
      let dep = start;
      for (let i = 0; i < tm; i += 1) {
        b = b * (1 + monthlyRate) + monthly;
        dep += monthly;
      }
      const intEarned = Math.max(0, b - dep);
      return {
        months: tm,
        totalDeposited: dep,
        grossInterest: intEarned,
        endingBalance: b,
        afterTaxInterest: intEarned * (1 - taxRate),
      };
    });

    return {
      endingBalance: balance,
      totalDeposited,
      grossInterest,
      estimatedTaxes,
      netInterest,
      afterTaxBalance,
      avgMonthlyInterest: grossInterest / months,
      schedule,
      termComparisons,
    };
  }

  function calculateBudget503020({
    monthlyNetIncome = 4600,
    emergencyMonths = 6,
    currentEmergencySavings = 5000,
    monthlyExtraSave = 200,
  }) {
    const net = nonNegative(monthlyNetIncome);
    const monthsTarget = Math.max(1, Math.min(24, nonNegative(emergencyMonths) || 6));
    const currentFund = nonNegative(currentEmergencySavings);
    const extra = nonNegative(monthlyExtraSave);

    const needsBudget = net * 0.5;
    const wantsBudget = net * 0.3;
    const savingsBudget = net * 0.2;

    // Essential emergency fund covers N months of Needs (50% essential living expenses)
    const emergencyTarget = needsBudget * monthsTarget;
    const remainingToGoal = Math.max(0, emergencyTarget - currentFund);
    const monthlyContribution = savingsBudget + extra;
    const monthsToGoal = monthlyContribution > 0 ? Math.ceil(remainingToGoal / monthlyContribution) : Infinity;

    return {
      monthlyNetIncome: net,
      needsBudget,
      wantsBudget,
      savingsBudget,
      emergencyTarget,
      currentFund,
      remainingToGoal,
      monthlyContribution,
      monthsToGoal,
      fundedPct: emergencyTarget > 0 ? Math.min(100, (currentFund / emergencyTarget) * 100) : 100,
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
    const clearHistBtn = document.getElementById("pad-clear-history-btn");
    if (!exprEl || !resEl) return;

    const STORAGE_KEY = "quickcalc_pad_history";
    let expr = "25 * 40 * 52";
    let history = [];
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) history = saved.slice(0, 10);
    } catch (_) {}

    const saveHistory = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
      } catch (_) {}
    };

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
          : '<div class="hint">Recent calculations will appear here (saved locally). Tap any item to reuse it.</div>';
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

    const runAction = (action) => {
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
          if (history.length > 10) history.pop();
          saveHistory();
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
        runAction(keyBtn.dataset.padKey);
      });
    }

    if (clearHistBtn) {
      clearHistBtn.addEventListener("click", () => {
        history = [];
        saveHistory();
        renderPad();
        if (window.CalcCommon) window.CalcCommon.showToast("History cleared");
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        window.CalcCommon.copySummary(resEl.textContent, copyBtn, "Result copied!");
      });
    }

    // Store active handler cleanly on window so SPA tab switches never duplicate keyboard listeners
    window.__quickCalcPadHandler = runAction;
    if (!window.__quickCalcPadKeyBound) {
      window.__quickCalcPadKeyBound = true;
      document.addEventListener("keydown", (e) => {
        if (!document.getElementById("digital-pad-root") || !window.__quickCalcPadHandler) return;
        const tag = (e.target && e.target.tagName) || "";
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (/^[0-9+\-*/.%^()]$/.test(e.key)) {
          e.preventDefault();
          window.__quickCalcPadHandler(e.key);
        } else if (e.key === "Enter" || e.key === "=") {
          e.preventDefault();
          window.__quickCalcPadHandler("=");
        } else if (e.key === "Backspace") {
          e.preventDefault();
          window.__quickCalcPadHandler("BACK");
        } else if (e.key === "Escape") {
          e.preventDefault();
          window.__quickCalcPadHandler("AC");
        }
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
      let latestRes = null;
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
        getSnapshot: () =>
          latestRes
            ? {
                primary: `${formatUSD(latestRes.annual)}/yr`,
                detail: `${formatUSD(latestRes.biweekly)} bi-weekly (${formatUSD(latestRes.effectiveHourly)}/hr eff.)`,
                numericValue: latestRes.annual,
                unit: "/yr",
              }
            : null,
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
          latestRes = res;

          setText("out-annual", formatUSD(res.annual));
          setText("out-monthly", formatUSD(res.monthly));
          setText("out-biweekly", formatUSD(res.biweekly));
          setText("out-semimonthly", formatUSD(res.semimonthly));
          setText("out-weekly", formatUSD(res.weekly));
          setText("out-daily", formatUSD(res.daily));
          setText("out-hours", `${formatNumber(res.totalHoursPerYear, 0)} hrs/yr`);
          setText("out-effective", `${formatUSD(res.effectiveHourly)}/hr`);

          // Update Take-Home Pay handoff link with live gross salary if present
          const handoffLink = document.getElementById("takehome-handoff-link");
          if (handoffLink) {
            handoffLink.href = `take-home-pay.html?annualGross=${Math.round(res.annual)}`;
          }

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
    } else if (calcType === "take-home-pay") {
      const stateSel = document.getElementById("stateSelect");
      if (stateSel && stateSel.options && typeof stateSel.innerHTML === "string") {
        stateSel.innerHTML =
          '<option value="custom">Custom Rate (%)</option>' +
          US_STATES_2026.map(
            (s) => `<option value="${s.code}">${s.name} (${s.ratePct}%)</option>`
          ).join("");
        stateSel.value = "AVG";
      }

      const updateStateHint = (code) => {
        const hintEl = document.getElementById("state-tax-hint");
        if (!hintEl) return;
        const found = US_STATES_2026.find((s) => s.code === code);
        hintEl.textContent = found ? `${found.name}: ${found.note}` : "Custom effective state rate";
      };

      if (stateSel) {
        stateSel.addEventListener("change", () => {
          const found = US_STATES_2026.find((s) => s.code === stateSel.value);
          const taxInput = document.getElementById("stateTaxPct");
          if (found && taxInput) {
            taxInput.value = String(found.ratePct);
          }
          updateStateHint(stateSel.value);
        });
      }

      let latestRes = null;
      bindCalculator({
        inputIds: ["annualGross", "filingStatus", "stateSelect", "stateTaxPct", "preTax401kPct", "healthInsuranceAnnual"],
        defaults: {
          annualGross: 75000,
          filingStatus: "single",
          stateSelect: "AVG",
          stateTaxPct: 4.5,
          preTax401kPct: 5,
          healthInsuranceAnnual: 1800,
        },
        resetBtnId: "reset-btn",
        copyBtnId: "copy-btn",
        getSnapshot: () =>
          latestRes
            ? {
                primary: `${formatUSD(latestRes.annualNet)}/yr`,
                detail: `${formatUSD(latestRes.biweeklyNet)} bi-weekly (${formatNumber(latestRes.effectiveTaxRatePct, 1)}% eff. tax)`,
                numericValue: latestRes.annualNet,
                unit: "/yr",
              }
            : null,
        onRender: () => {
          const annualGross = readNumber("annualGross", 75000);
          const filingEl = document.getElementById("filingStatus");
          const filingStatus = filingEl ? filingEl.value : "single";
          const stateTaxPct = readNumber("stateTaxPct", 4.5);
          const preTax401kPct = readNumber("preTax401kPct", 5);
          const healthInsuranceAnnual = readNumber("healthInsuranceAnnual", 1800);

          if (stateSel) {
            const matched = US_STATES_2026.find((s) => s.code === stateSel.value);
            if (matched && Math.abs(matched.ratePct - stateTaxPct) > 0.05) {
              stateSel.value = "custom";
            }
            updateStateHint(stateSel.value);
          }

          const res = calculateTakeHomePay({
            annualGross,
            filingStatus,
            stateTaxPct,
            preTax401kPct,
            healthInsuranceAnnual,
          });
          latestRes = res;

          setText("out-net-annual", formatUSD(res.annualNet));
          setText("out-net-monthly", formatUSD(res.monthlyNet));
          setText("out-net-biweekly", formatUSD(res.biweeklyNet));
          setText("out-fed-tax", formatUSD(res.federalTax));
          setText("out-fica-tax", formatUSD(res.ficaTax));
          setText("out-state-tax", formatUSD(res.stateTax));
          setText("out-401k", formatUSD(res.preTax401k));
          setText("out-eff-tax", `${formatNumber(res.effectiveTaxRatePct, 1)}% (${res.marginalRatePct}% marg.)`);

          const budgetLink = document.getElementById("budget-handoff-link");
          if (budgetLink) {
            budgetLink.href = `budget-50-30-20.html?monthlyNetIncome=${Math.round(res.monthlyNet)}`;
          }

          renderDonutChart(
            "donut-chart",
            [
              { label: "Take-Home Net", value: res.annualNet, color: "var(--primary)" },
              { label: "Federal Tax", value: res.federalTax, color: "var(--accent)" },
              { label: "FICA (SS + Med)", value: res.ficaTax, color: "var(--accent-2)" },
              { label: "State + Pre-Tax", value: res.stateTax + res.preTax401k + res.preTaxHealth, color: "#f59e0b" },
            ],
            "Net Pay",
            formatCompactUSD(res.annualNet)
          );

          return `2026 U.S. Paycheck Estimate (${formatUSD(annualGross)} gross, ${filingStatus}): Net Take-Home ${formatUSD(res.annualNet)}/yr (${formatUSD(res.biweeklyNet)} bi-weekly) | Federal ${formatUSD(res.federalTax)} | FICA ${formatUSD(res.ficaTax)} | State ${formatUSD(res.stateTax)}.`;
        },
      });
    } else if (calcType === "mortgage-calculator") {
      let latestRes = null;
      bindCalculator({
        inputIds: [
          "homePrice",
          "downPaymentPct",
          "interestRatePct",
          "termYears",
          "propertyTaxAnnual",
          "homeInsuranceAnnual",
          "hoaMonthly",
        ],
        defaults: {
          homePrice: 420000,
          downPaymentPct: 20,
          interestRatePct: 6.5,
          termYears: 30,
          propertyTaxAnnual: 4800,
          homeInsuranceAnnual: 1600,
          hoaMonthly: 0,
        },
        resetBtnId: "reset-btn",
        copyBtnId: "copy-btn",
        csvFilename: "quickcalc-mortgage-schedule.csv",
        getCsvData: () =>
          latestRes
            ? {
                headers: ["Year", "Principal Paid ($)", "Interest Paid ($)", "Ending Balance ($)"],
                rows: latestRes.schedule.map((r) => [
                  r.year,
                  r.principalPaid.toFixed(2),
                  r.interestPaid.toFixed(2),
                  r.endingBalance.toFixed(2),
                ]),
              }
            : null,
        getSnapshot: () =>
          latestRes
            ? {
                primary: `${formatUSD(latestRes.totalMonthly)}/mo`,
                detail: `P&I ${formatUSD(latestRes.monthlyPI)} | Total Int: ${formatUSD(latestRes.totalInterest)}`,
                numericValue: latestRes.totalMonthly,
                unit: "/mo",
              }
            : null,
        onRender: () => {
          const homePrice = readNumber("homePrice", 420000);
          const downPaymentPct = readNumber("downPaymentPct", 20);
          const interestRatePct = readNumber("interestRatePct", 6.5);
          const termYears = readNumber("termYears", 30);
          const propertyTaxAnnual = readNumber("propertyTaxAnnual", 4800);
          const homeInsuranceAnnual = readNumber("homeInsuranceAnnual", 1600);
          const hoaMonthly = readNumber("hoaMonthly", 0);

          const res = calculateMortgage({
            homePrice,
            downPaymentPct,
            interestRatePct,
            termYears,
            propertyTaxAnnual,
            homeInsuranceAnnual,
            hoaMonthly,
          });
          latestRes = res;

          setText("out-total-monthly", `${formatUSD(res.totalMonthly)}/mo`);
          setText("out-pi", formatUSD(res.monthlyPI));
          setText("out-loan-amount", formatUSD(res.loanPrincipal));
          setText("out-down-dollar", `${formatUSD(res.downPayment)} (${formatNumber(res.ltvPct, 1)}% LTV)`);
          setText("out-tax-ins", formatUSD(res.monthlyPropertyTax + res.monthlyInsurance));
          setText("out-pmi-hoa", formatUSD(res.monthlyPmi + res.monthlyHoa));
          setText("out-total-interest", formatUSD(res.totalInterest));

          renderDonutChart(
            "donut-chart",
            [
              { label: "Principal & Interest", value: res.monthlyPI, color: "var(--primary)" },
              { label: "Property Tax", value: res.monthlyPropertyTax, color: "var(--accent)" },
              { label: "Home Insurance", value: res.monthlyInsurance, color: "var(--accent-2)" },
              { label: "PMI + HOA", value: res.monthlyPmi + res.monthlyHoa, color: "#f59e0b" },
            ],
            "Monthly PITI",
            formatCompactUSD(res.totalMonthly)
          );

          const compBody = document.getElementById("mortgage-comparison-body");
          if (compBody) {
            compBody.innerHTML = res.termComparisons
              .map(
                (row) => `<tr>
                  <td>${row.years} Years</td>
                  <td>${formatUSD(row.monthlyPI)}/mo</td>
                  <td><strong>${formatUSD(row.totalMonthly)}/mo</strong></td>
                  <td>${formatUSD(row.totalInterest)}</td>
                </tr>`
              )
              .join("");
          }

          const schedBody = document.getElementById("mortgage-schedule-body");
          if (schedBody) {
            schedBody.innerHTML = res.schedule
              .map(
                (row) => `<tr>
                  <td>Year ${row.year}</td>
                  <td>${formatUSD(row.principalPaid)}</td>
                  <td>${formatUSD(row.interestPaid)}</td>
                  <td><strong>${formatUSD(row.endingBalance)}</strong></td>
                </tr>`
              )
              .join("");
          }

          return `Mortgage Estimate (${formatUSD(homePrice)}, ${downPaymentPct}% down @ ${interestRatePct}% for ${termYears} yrs): ${formatUSD(res.totalMonthly)}/mo total (${formatUSD(res.monthlyPI)} P&I, Total Interest: ${formatUSD(res.totalInterest)}).`;
        },
      });
    } else if (calcType === "401k-retirement") {
      let latestRes = null;
      bindCalculator({
        inputIds: [
          "currentAge",
          "retirementAge",
          "currentBalance",
          "annualSalary",
          "contributionPct",
          "employerMatchPct",
          "annualReturnPct",
        ],
        defaults: {
          currentAge: 30,
          retirementAge: 65,
          currentBalance: 25000,
          annualSalary: 80000,
          contributionPct: 8,
          employerMatchPct: 4,
          annualReturnPct: 7,
        },
        resetBtnId: "reset-btn",
        copyBtnId: "copy-btn",
        csvFilename: "quickcalc-401k-projection.csv",
        getCsvData: () =>
          latestRes
            ? {
                headers: ["Year", "Age", "Total Contributions ($)", "Investment Growth ($)", "Ending Balance ($)"],
                rows: latestRes.schedule.map((r) => [
                  r.year,
                  r.age,
                  r.totalContributions.toFixed(2),
                  r.totalInterest.toFixed(2),
                  r.endingBalance.toFixed(2),
                ]),
              }
            : null,
        getSnapshot: () =>
          latestRes
            ? {
                primary: formatCompactUSD(latestRes.endingBalance),
                detail: `${formatUSD(latestRes.monthlySafeWithdrawal4Pct)}/mo @ 4% rule`,
                numericValue: latestRes.endingBalance,
                unit: "",
              }
            : null,
        onRender: () => {
          const currentAge = readNumber("currentAge", 30);
          const retirementAge = readNumber("retirementAge", 65);
          const currentBalance = readNumber("currentBalance", 25000);
          const annualSalary = readNumber("annualSalary", 80000);
          const contributionPct = readNumber("contributionPct", 8);
          const employerMatchPct = readNumber("employerMatchPct", 4);
          const annualReturnPct = readNumber("annualReturnPct", 7);

          const res = calculate401k({
            currentAge,
            retirementAge,
            currentBalance,
            annualSalary,
            contributionPct,
            employerMatchPct,
            annualReturnPct,
          });
          latestRes = res;

          setText("out-401k-balance", formatUSD(res.endingBalance));
          setText("out-401k-employee", formatUSD(res.totalEmployee));
          setText("out-401k-match", formatUSD(res.totalMatch));
          setText("out-401k-growth", formatUSD(res.totalGrowth));
          setText("out-401k-monthly-draw", `${formatUSD(res.monthlySafeWithdrawal4Pct)}/mo`);
          setText("out-401k-annual-contrib", `${formatUSD(res.employeeAnnual + res.matchAnnual)}/yr`);

          renderGrowthChart("growth-chart", res.schedule);
          renderDonutChart(
            "donut-chart",
            [
              { label: "Your Principal & Contributions", value: res.totalEmployee, color: "var(--accent)" },
              { label: "Employer Match", value: res.totalMatch, color: "var(--accent-2)" },
              { label: "Investment Growth", value: res.totalGrowth, color: "var(--primary)" },
            ],
            `Age ${currentAge + res.years}`,
            formatCompactUSD(res.endingBalance)
          );

          const tbody = document.getElementById("schedule-401k-body");
          if (tbody) {
            tbody.innerHTML = res.schedule
              .map(
                (row) => `<tr>
                  <td>Age ${row.age} (Yr ${row.year})</td>
                  <td>${formatUSD(row.totalContributions)}</td>
                  <td>${formatUSD(row.totalInterest)}</td>
                  <td><strong>${formatUSD(row.endingBalance)}</strong></td>
                </tr>`
              )
              .join("");
          }

          return `401(k) Projection (${res.years} yrs @ ${annualReturnPct}%): ${formatUSD(res.endingBalance)} at age ${currentAge + res.years} | Employer Match: ${formatUSD(res.totalMatch)} | 4% Rule Income: ${formatUSD(res.monthlySafeWithdrawal4Pct)}/mo.`;
        },
      });
    } else if (calcType === "debt-payoff") {
      let latestRes = null;
      bindCalculator({
        inputIds: ["debtBalance", "debtApr", "monthlyPayment", "extraPayment"],
        defaults: {
          debtBalance: 8500,
          debtApr: 21.99,
          monthlyPayment: 260,
          extraPayment: 100,
        },
        resetBtnId: "reset-btn",
        copyBtnId: "copy-btn",
        csvFilename: "quickcalc-debt-payoff.csv",
        getCsvData: () =>
          latestRes && latestRes.boosted.viable
            ? {
                headers: ["Month", "Payment ($)", "Principal ($)", "Interest ($)", "Remaining Balance ($)"],
                rows: latestRes.boosted.schedule.map((r) => [
                  r.month,
                  r.payment.toFixed(2),
                  r.principalPaid.toFixed(2),
                  r.interest.toFixed(2),
                  r.endingBalance.toFixed(2),
                ]),
              }
            : null,
        getSnapshot: () =>
          latestRes && latestRes.boosted.viable
            ? {
                primary: `${latestRes.boosted.months} mos`,
                detail: `Total Int: ${formatUSD(latestRes.boosted.totalInterest)}`,
                numericValue: latestRes.boosted.totalInterest,
                unit: " interest",
              }
            : null,
        onRender: () => {
          const balance = readNumber("debtBalance", 8500);
          const aprPct = readNumber("debtApr", 21.99);
          const monthlyPayment = readNumber("monthlyPayment", 260);
          const extraPayment = readNumber("extraPayment", 100);

          const res = calculateDebtPayoff({ balance, aprPct, monthlyPayment, extraPayment });
          latestRes = res;

          if (!res.boosted.viable) {
            setText("out-payoff-time", "Payment too low");
            setText("out-debt-interest", "—");
            setText("out-interest-saved", "Increase payment above monthly interest");
            setText("out-months-saved", "—");
            setText("out-debt-total", "—");
            return "Monthly payment does not exceed monthly interest charge.";
          }

          const yrs = (res.boosted.months / 12).toFixed(1);
          setText("out-payoff-time", `${res.boosted.months} mos (${yrs} yrs)`);
          setText("out-debt-interest", formatUSD(res.boosted.totalInterest));
          setText("out-interest-saved", formatUSD(res.interestSaved));
          setText("out-months-saved", `${res.monthsSaved} months faster`);
          setText("out-debt-total", formatUSD(res.boosted.totalPaid));

          renderDonutChart(
            "donut-chart",
            [
              { label: "Original Balance", value: res.balance, color: "var(--accent)" },
              { label: "Total Interest", value: res.boosted.totalInterest, color: "var(--primary)" },
            ],
            "Payoff Time",
            `${res.boosted.months} mo`
          );

          const tbody = document.getElementById("debt-schedule-body");
          if (tbody) {
            tbody.innerHTML = res.boosted.schedule
              .map(
                (row) => `<tr>
                  <td>Month ${row.month}</td>
                  <td>${formatUSD(row.payment)}</td>
                  <td>${formatUSD(row.principalPaid)}</td>
                  <td>${formatUSD(row.interest)}</td>
                  <td><strong>${formatUSD(row.endingBalance)}</strong></td>
                </tr>`
              )
              .join("");
          }

          return `Debt Payoff (${formatUSD(balance)} @ ${aprPct}% APR, ${formatUSD(res.combinedPayment)}/mo): Debt-free in ${res.boosted.months} months (${formatUSD(res.interestSaved)} interest saved with extra payment).`;
        },
      });
    } else if (calcType === "freelance-rate") {
      let latestRes = null;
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
        getSnapshot: () =>
          latestRes
            ? {
                primary: `${formatUSD(latestRes.hourlyRate)}/hr`,
                detail: `Day: ${formatUSD(latestRes.dayRate)} | Gross: ${formatUSD(latestRes.grossRevenueNeeded)}`,
                numericValue: latestRes.hourlyRate,
                unit: "/hr",
              }
            : null,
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
          latestRes = res;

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
      let latestRes = null;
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
        getSnapshot: () =>
          latestRes
            ? {
                primary: `${formatUSD(latestRes.totalPerPerson)}/person`,
                detail: `Tip: ${formatUSD(latestRes.tipTotal)} | Total: ${formatUSD(latestRes.grandTotal)}`,
                numericValue: latestRes.totalPerPerson,
                unit: "/person",
              }
            : null,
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
          latestRes = res;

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
      let latestRes = null;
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
        csvFilename: "quickcalc-compound-savings.csv",
        getCsvData: () =>
          latestRes
            ? {
                headers: ["Year", "Total Contributions ($)", "Interest Earned ($)", "Ending Balance ($)"],
                rows: latestRes.schedule.map((r) => [
                  r.year,
                  r.totalContributions.toFixed(2),
                  r.totalInterest.toFixed(2),
                  r.endingBalance.toFixed(2),
                ]),
              }
            : null,
        getSnapshot: () =>
          latestRes
            ? {
                primary: formatUSD(latestRes.endingBalance),
                detail: `Interest: ${formatUSD(latestRes.totalInterest)}`,
                numericValue: latestRes.endingBalance,
                unit: "",
              }
            : null,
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
          latestRes = res;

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
      let latestRes = null;
      bindCalculator({
        inputIds: ["annualIncome", "monthlyDebts", "rentRatio"],
        defaults: {
          annualIncome: 65000,
          monthlyDebts: 350,
          rentRatio: 30,
        },
        resetBtnId: "reset-btn",
        copyBtnId: "copy-btn",
        getSnapshot: () =>
          latestRes
            ? {
                primary: `${formatUSD(latestRes.recommendedRent)}/mo`,
                detail: `40x Cap: ${formatUSD(latestRes.fortyXLandlordCap)} | DTI Cap: ${formatUSD(latestRes.dtiAdjustedCap)}`,
                numericValue: latestRes.recommendedRent,
                unit: "/mo",
              }
            : null,
        onRender: () => {
          const annualGrossIncome = readNumber("annualIncome", 0);
          const monthlyDebts = readNumber("monthlyDebts", 0);
          const rentRatioPct = readNumber("rentRatio", 30);

          const res = calculateRentAffordability({
            annualGrossIncome,
            monthlyDebts,
            rentRatioPct,
          });
          latestRes = res;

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
      let latestRes = null;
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
        csvFilename: "quickcalc-auto-loan-comparison.csv",
        getCsvData: () =>
          latestRes
            ? {
                headers: ["Term (Months)", "Monthly Payment ($)", "Total Interest ($)", "Total Paid ($)"],
                rows: latestRes.termComparisons.map((r) => [
                  r.months,
                  r.monthlyPayment.toFixed(2),
                  r.totalInterest.toFixed(2),
                  r.totalPaid.toFixed(2),
                ]),
              }
            : null,
        getSnapshot: () =>
          latestRes
            ? {
                primary: `${formatUSD(latestRes.monthlyPayment)}/mo`,
                detail: `Total Int: ${formatUSD(latestRes.totalInterest)}`,
                numericValue: latestRes.monthlyPayment,
                unit: "/mo",
              }
            : null,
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
          latestRes = res;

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
    } else if (calcType === "cd-savings") {
      let latestRes = null;
      bindCalculator({
        inputIds: ["cdDeposit", "cdMonthly", "cdApy", "cdTermMonths", "cdTaxBracket"],
        defaults: {
          cdDeposit: 10000,
          cdMonthly: 250,
          cdApy: 4.5,
          cdTermMonths: 12,
          cdTaxBracket: 22,
        },
        resetBtnId: "reset-btn",
        copyBtnId: "copy-btn",
        csvFilename: "quickcalc-cd-hysa-schedule.csv",
        getCsvData: () =>
          latestRes
            ? {
                headers: ["Month", "Total Deposited ($)", "Interest Earned ($)", "Ending Balance ($)"],
                rows: latestRes.schedule.map((r) => [
                  r.month,
                  r.totalDeposited.toFixed(2),
                  r.totalInterest.toFixed(2),
                  r.endingBalance.toFixed(2),
                ]),
              }
            : null,
        getSnapshot: () =>
          latestRes
            ? {
                primary: formatUSD(latestRes.endingBalance),
                detail: `Interest: ${formatUSD(latestRes.grossInterest)} (${formatUSD(latestRes.netInterest)} net)`,
                numericValue: latestRes.endingBalance,
                unit: "",
              }
            : null,
        onRender: () => {
          const deposit = readNumber("cdDeposit", 10000);
          const monthlyAddition = readNumber("cdMonthly", 250);
          const apyPct = readNumber("cdApy", 4.5);
          const termMonths = readNumber("cdTermMonths", 12);
          const taxBracketPct = readNumber("cdTaxBracket", 22);

          const res = calculateCDAndHYSA({
            deposit,
            monthlyAddition,
            apyPct,
            termMonths,
            taxBracketPct,
          });
          latestRes = res;

          setText("out-cd-balance", formatUSD(res.endingBalance));
          setText("out-cd-deposited", formatUSD(res.totalDeposited));
          setText("out-cd-interest", formatUSD(res.grossInterest));
          setText("out-cd-tax", formatUSD(res.estimatedTaxes));
          setText("out-cd-net-interest", formatUSD(res.netInterest));
          setText("out-cd-monthly-avg", `${formatUSD(res.avgMonthlyInterest)}/mo`);

          renderDonutChart(
            "donut-chart",
            [
              { label: "Total Deposited", value: res.totalDeposited, color: "var(--accent)" },
              { label: "After-Tax Interest", value: res.netInterest, color: "var(--primary)" },
              { label: "Est. Tax on Interest", value: res.estimatedTaxes, color: "var(--accent-2)" },
            ],
            "Maturity Value",
            formatCompactUSD(res.endingBalance)
          );

          const tbody = document.getElementById("cd-comparison-body");
          if (tbody) {
            tbody.innerHTML = res.termComparisons
              .map(
                (row) => `<tr>
                  <td>${row.months} Months</td>
                  <td>${formatUSD(row.totalDeposited)}</td>
                  <td>${formatUSD(row.grossInterest)}</td>
                  <td><strong>${formatUSD(row.endingBalance)}</strong></td>
                </tr>`
              )
              .join("");
          }

          return `CD / HYSA Projection (${termMonths} mo @ ${apyPct}% APY): Balance ${formatUSD(res.endingBalance)} | Gross Interest ${formatUSD(res.grossInterest)} | After-Tax Interest ${formatUSD(res.netInterest)}.`;
        },
      });
    } else if (calcType === "budget-50-30-20") {
      let latestRes = null;
      bindCalculator({
        inputIds: ["monthlyNetIncome", "emergencyMonths", "currentEmergencySavings", "monthlyExtraSave"],
        defaults: {
          monthlyNetIncome: 4600,
          emergencyMonths: 6,
          currentEmergencySavings: 5000,
          monthlyExtraSave: 200,
        },
        resetBtnId: "reset-btn",
        copyBtnId: "copy-btn",
        getSnapshot: () =>
          latestRes
            ? {
                primary: `${formatUSD(latestRes.needsBudget)}/mo Needs`,
                detail: `Savings: ${formatUSD(latestRes.savingsBudget)}/mo | Emergency Goal: ${formatUSD(latestRes.emergencyTarget)}`,
                numericValue: latestRes.savingsBudget,
                unit: "/mo",
              }
            : null,
        onRender: () => {
          const monthlyNetIncome = readNumber("monthlyNetIncome", 4600);
          const emergencyMonths = readNumber("emergencyMonths", 6);
          const currentEmergencySavings = readNumber("currentEmergencySavings", 5000);
          const monthlyExtraSave = readNumber("monthlyExtraSave", 200);

          const res = calculateBudget503020({
            monthlyNetIncome,
            emergencyMonths,
            currentEmergencySavings,
            monthlyExtraSave,
          });
          latestRes = res;

          setText("out-budget-needs", `${formatUSD(res.needsBudget)}/mo`);
          setText("out-budget-wants", `${formatUSD(res.wantsBudget)}/mo`);
          setText("out-budget-savings", `${formatUSD(res.savingsBudget)}/mo`);
          setText("out-emergency-target", formatUSD(res.emergencyTarget));
          setText("out-emergency-gap", formatUSD(res.remainingToGoal));
          setText(
            "out-emergency-months",
            res.remainingToGoal === 0
              ? "Fully Funded!"
              : Number.isFinite(res.monthsToGoal)
              ? `${res.monthsToGoal} months`
              : "—"
          );

          renderDonutChart(
            "donut-chart",
            [
              { label: "Needs (50%)", value: res.needsBudget, color: "var(--accent)" },
              { label: "Wants (30%)", value: res.wantsBudget, color: "var(--accent-2)" },
              { label: "Savings & Debt (20%)", value: res.savingsBudget, color: "var(--primary)" },
            ],
            "Net Income",
            formatCompactUSD(res.monthlyNetIncome)
          );

          return `50/30/20 Budget (${formatUSD(monthlyNetIncome)}/mo net): Needs ${formatUSD(res.needsBudget)} | Wants ${formatUSD(res.wantsBudget)} | Savings ${formatUSD(res.savingsBudget)} | ${emergencyMonths}-Mo Emergency Goal: ${formatUSD(res.emergencyTarget)}.`;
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
    US_STATES_2026,
    calculateHourlyToSalary,
    calculateTakeHomePay,
    calculateMortgage,
    calculate401k,
    calculateDebtPayoff,
    calculateCDAndHYSA,
    calculateBudget503020,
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
