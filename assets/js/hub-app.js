(function () {
  "use strict";

  const TABS = [
    {
      id: "hourly-to-salary",
      label: "Hourly to Salary",
      page: "hourly-to-salary.html",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>',
    },
    {
      id: "digital-pad",
      label: "Smart Keypad",
      page: null,
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="3"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="10" y2="11"/><line x1="14" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="10" y2="15"/><line x1="14" y1="15" x2="16" y2="15"/></svg>',
    },
    {
      id: "compound-interest",
      label: "Compound Growth",
      page: "compound-interest.html",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
    },
    {
      id: "auto-loan",
      label: "Auto Loan",
      page: "auto-loan.html",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14v-5l-2-5H7l-2 5v5z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>',
    },
    {
      id: "rent-affordability",
      label: "Rent Budget",
      page: "rent-affordability.html",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5L12 3l9 7.5V21H3z"/></svg>',
    },
    {
      id: "freelance-rate",
      label: "Freelance Rate",
      page: "freelance-rate.html",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    },
    {
      id: "tip-calculator",
      label: "Tip Split",
      page: "tip-calculator.html",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    },
    {
      id: "percentage-calculator",
      label: "Percentage & Tax",
      page: "percentage-calculator.html",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
    },
  ];

  function fullGuideLink(page, label) {
    return page
      ? `<a class="btn btn-secondary" href="${page}">${label || "Full Guide & Reference Table"} &rarr;</a>`
      : "";
  }

  function getTemplate(tabId) {
    switch (tabId) {
      case "digital-pad":
        return `
          <div id="digital-pad-root" class="digital-calc">
            <section class="panel" aria-label="Smart scientific calculator pad">
              <h2>Smart Digital &amp; Scientific Keypad</h2>
              <div class="calc-screen" aria-live="polite">
                <div id="pad-expr" class="calc-expr">25 * 40 * 52</div>
                <div id="pad-result" class="calc-live-result">52,000</div>
              </div>
              <div class="sci-row">
                <button class="key-btn sci" type="button" data-pad-key="sin(">sin</button>
                <button class="key-btn sci" type="button" data-pad-key="cos(">cos</button>
                <button class="key-btn sci" type="button" data-pad-key="tan(">tan</button>
                <button class="key-btn sci" type="button" data-pad-key="log(">log</button>
                <button class="key-btn sci" type="button" data-pad-key="ln(">ln</button>
                <button class="key-btn sci" type="button" data-pad-key="sqrt(">√x</button>
                <button class="key-btn sci" type="button" data-pad-key="SQ">x²</button>
                <button class="key-btn sci" type="button" data-pad-key="^">xʸ</button>
                <button class="key-btn sci" type="button" data-pad-key="(">(</button>
                <button class="key-btn sci" type="button" data-pad-key=")">)</button>
              </div>
              <div class="keypad-grid">
                <button class="key-btn danger" type="button" data-pad-key="AC">AC</button>
                <button class="key-btn op" type="button" data-pad-key="BACK">⌫</button>
                <button class="key-btn op" type="button" data-pad-key="%">%</button>
                <button class="key-btn op" type="button" data-pad-key="/">÷</button>
                <button class="key-btn" type="button" data-pad-key="7">7</button>
                <button class="key-btn" type="button" data-pad-key="8">8</button>
                <button class="key-btn" type="button" data-pad-key="9">9</button>
                <button class="key-btn op" type="button" data-pad-key="*">×</button>
                <button class="key-btn" type="button" data-pad-key="4">4</button>
                <button class="key-btn" type="button" data-pad-key="5">5</button>
                <button class="key-btn" type="button" data-pad-key="6">6</button>
                <button class="key-btn op" type="button" data-pad-key="-">−</button>
                <button class="key-btn" type="button" data-pad-key="1">1</button>
                <button class="key-btn" type="button" data-pad-key="2">2</button>
                <button class="key-btn" type="button" data-pad-key="3">3</button>
                <button class="key-btn op" type="button" data-pad-key="+">+</button>
                <button class="key-btn" type="button" data-pad-key="NEG">±</button>
                <button class="key-btn" type="button" data-pad-key="0">0</button>
                <button class="key-btn" type="button" data-pad-key=".">.</button>
                <button class="key-btn eq" type="button" data-pad-key="=">=</button>
              </div>
              <div class="action-row">
                <button id="pad-copy-btn" class="btn btn-primary" type="button">Copy Result</button>
                <button class="key-btn sci" style="padding:0.55rem 0.9rem;" type="button" data-pad-key="pi">π</button>
                <button class="key-btn sci" style="padding:0.55rem 0.9rem;" type="button" data-pad-key="INV">1/x</button>
              </div>
            </section>
            <section class="panel" aria-label="Calculation history">
              <h2>History Tape</h2>
              <div id="pad-history" class="history-list"></div>
            </section>
          </div>`;

      case "hourly-to-salary":
        return `
          <div class="calc-layout">
            <section class="panel">
              <h2>Work Schedule &amp; Wage</h2>
              <div class="field-group">
                <label for="hourlyRate">Hourly Wage ($ USD)</label>
                <input id="hourlyRate" type="number" min="0" step="0.25" value="25">
                <input type="range" data-sync="hourlyRate" min="10" max="120" step="0.5" value="25" aria-label="Hourly wage slider">
                <div class="preset-row">
                  <button class="preset-btn" type="button" data-preset-target="hourlyRate" data-preset-value="15">$15</button>
                  <button class="preset-btn" type="button" data-preset-target="hourlyRate" data-preset-value="20">$20</button>
                  <button class="preset-btn active" type="button" data-preset-target="hourlyRate" data-preset-value="25">$25</button>
                  <button class="preset-btn" type="button" data-preset-target="hourlyRate" data-preset-value="35">$35</button>
                  <button class="preset-btn" type="button" data-preset-target="hourlyRate" data-preset-value="50">$50</button>
                </div>
              </div>
              <div class="field-row">
                <div class="field-group">
                  <label for="hoursPerWeek">Regular Hrs / Week</label>
                  <input id="hoursPerWeek" type="number" min="0" max="80" step="0.5" value="40">
                  <input type="range" data-sync="hoursPerWeek" min="10" max="60" step="1" value="40" aria-label="Hours per week slider">
                </div>
                <div class="field-group">
                  <label for="weeksPerYear">Paid Weeks / Year</label>
                  <input id="weeksPerYear" type="number" min="1" max="52" step="1" value="52">
                  <input type="range" data-sync="weeksPerYear" min="20" max="52" step="1" value="52" aria-label="Weeks per year slider">
                </div>
              </div>
              <div class="field-row">
                <div class="field-group">
                  <label for="overtimeHours">Overtime Hrs / Week</label>
                  <input id="overtimeHours" type="number" min="0" max="60" step="0.5" value="0">
                  <input type="range" data-sync="overtimeHours" min="0" max="30" step="0.5" value="0" aria-label="Overtime hours slider">
                </div>
                <div class="field-group">
                  <label for="overtimeMultiplier">Overtime Rate</label>
                  <select id="overtimeMultiplier">
                    <option value="1.5" selected>1.5x (Standard)</option>
                    <option value="2">2.0x (Double Time)</option>
                    <option value="1">1.0x (Straight)</option>
                  </select>
                </div>
              </div>
              <div class="action-row">
                <button id="copy-btn" class="btn btn-primary" type="button">Copy Summary</button>
                <button id="reset-btn" class="btn btn-secondary" type="button">Reset</button>
                ${fullGuideLink("hourly-to-salary.html", "Salary Chart ($15–$60/hr)")}
              </div>
            </section>
            <section class="panel" aria-live="polite">
              <h2>Estimated Gross Income</h2>
              <div class="highlight-result">
                <div class="highlight-label">Annual Gross Salary</div>
                <div id="out-annual" class="highlight-value">$52,000.00</div>
              </div>
              <div class="stat-grid">
                <div class="stat-box"><div class="label">Monthly (12/yr)</div><div id="out-monthly" class="value">$4,333.33</div></div>
                <div class="stat-box"><div class="label">Bi-Weekly (26/yr)</div><div id="out-biweekly" class="value">$2,000.00</div></div>
                <div class="stat-box"><div class="label">Semi-Monthly (24/yr)</div><div id="out-semimonthly" class="value">$2,166.67</div></div>
                <div class="stat-box"><div class="label">Weekly Pay</div><div id="out-weekly" class="value">$1,000.00</div></div>
                <div class="stat-box"><div class="label">Daily (5-Day)</div><div id="out-daily" class="value">$200.00</div></div>
                <div class="stat-box"><div class="label">Effective Rate</div><div id="out-effective" class="value">$25.00/hr</div></div>
              </div>
              <div id="donut-chart" class="chart-box"></div>
              <p class="hint">Annual hours: <strong id="out-hours">2,080 hrs/yr</strong></p>
            </section>
          </div>`;

      case "compound-interest":
        return `
          <div class="calc-layout">
            <section class="panel">
              <h2>Savings Growth Plan</h2>
              <div class="field-group">
                <label for="principal">Initial Deposit ($ USD)</label>
                <input id="principal" type="number" min="0" step="100" value="5000">
                <input type="range" data-sync="principal" min="0" max="100000" step="500" value="5000" aria-label="Initial deposit slider">
              </div>
              <div class="field-group">
                <label for="monthlyContribution">Monthly Deposit ($ USD)</label>
                <input id="monthlyContribution" type="number" min="0" step="25" value="300">
                <input type="range" data-sync="monthlyContribution" min="0" max="3000" step="25" value="300" aria-label="Monthly deposit slider">
              </div>
              <div class="field-row">
                <div class="field-group">
                  <label for="annualRate">Annual Return (%)</label>
                  <input id="annualRate" type="number" min="0" max="50" step="0.1" value="7">
                  <input type="range" data-sync="annualRate" min="0" max="18" step="0.2" value="7" aria-label="Annual rate slider">
                  <div class="preset-row">
                    <button class="preset-btn" type="button" data-preset-target="annualRate" data-preset-value="4.5">4.5% HYSA</button>
                    <button class="preset-btn active" type="button" data-preset-target="annualRate" data-preset-value="7">7% Index</button>
                    <button class="preset-btn" type="button" data-preset-target="annualRate" data-preset-value="10">10%</button>
                  </div>
                </div>
                <div class="field-group">
                  <label for="years">Years to Grow</label>
                  <input id="years" type="number" min="1" max="60" step="1" value="10">
                  <input type="range" data-sync="years" min="1" max="40" step="1" value="10" aria-label="Years slider">
                </div>
              </div>
              <div class="field-group">
                <label for="compoundFreq">Compounding Frequency</label>
                <select id="compoundFreq">
                  <option value="12" selected>Monthly (12x / year)</option>
                  <option value="365">Daily (365x / year)</option>
                  <option value="4">Quarterly (4x / year)</option>
                  <option value="1">Annually (1x / year)</option>
                </select>
              </div>
              <div class="action-row">
                <button id="copy-btn" class="btn btn-primary" type="button">Copy Summary</button>
                <button id="reset-btn" class="btn btn-secondary" type="button">Reset</button>
                ${fullGuideLink("compound-interest.html", "Year-by-Year Schedule")}
              </div>
            </section>
            <section class="panel" aria-live="polite">
              <h2>Projected Future Balance</h2>
              <div class="highlight-result">
                <div class="highlight-label">Estimated Ending Balance</div>
                <div id="out-balance" class="highlight-value">$61,973.85</div>
              </div>
              <div class="stat-grid">
                <div class="stat-box"><div class="label">Total Contributions</div><div id="out-contributions" class="value">$41,000.00</div></div>
                <div class="stat-box"><div class="label">Interest Earned</div><div id="out-interest" class="value">$20,973.85</div></div>
                <div class="stat-box"><div class="label">Effective APY</div><div id="out-apy" class="value">7.23% APY</div></div>
                <div class="stat-box"><div class="label">Rule of 72 Doubling</div><div id="out-double-years" class="value">10.3 yrs</div></div>
              </div>
              <div id="growth-chart" class="chart-box"></div>
              <div id="donut-chart" class="chart-box"></div>
            </section>
          </div>`;

      case "auto-loan":
        return `
          <div class="calc-layout">
            <section class="panel">
              <h2>Vehicle &amp; Loan Terms</h2>
              <div class="field-group">
                <label for="vehiclePrice">Vehicle Price ($ USD)</label>
                <input id="vehiclePrice" type="number" min="0" step="500" value="32000">
                <input type="range" data-sync="vehiclePrice" min="5000" max="100000" step="500" value="32000" aria-label="Vehicle price slider">
              </div>
              <div class="field-row">
                <div class="field-group">
                  <label for="downPayment">Down Payment ($)</label>
                  <input id="downPayment" type="number" min="0" step="250" value="4000">
                  <input type="range" data-sync="downPayment" min="0" max="30000" step="250" value="4000" aria-label="Down payment slider">
                </div>
                <div class="field-group">
                  <label for="tradeIn">Trade-In Value ($)</label>
                  <input id="tradeIn" type="number" min="0" step="250" value="0">
                </div>
              </div>
              <div class="field-row">
                <div class="field-group">
                  <label for="salesTaxPct">Sales Tax (%)</label>
                  <input id="salesTaxPct" type="number" min="0" max="20" step="0.1" value="6.5">
                </div>
                <div class="field-group">
                  <label for="aprPct">Interest Rate (APR %)</label>
                  <input id="aprPct" type="number" min="0" max="30" step="0.1" value="6.5">
                  <input type="range" data-sync="aprPct" min="0" max="18" step="0.1" value="6.5" aria-label="APR slider">
                  <div class="preset-row">
                    <button class="preset-btn" type="button" data-preset-target="aprPct" data-preset-value="4.9">4.9%</button>
                    <button class="preset-btn active" type="button" data-preset-target="aprPct" data-preset-value="6.5">6.5%</button>
                    <button class="preset-btn" type="button" data-preset-target="aprPct" data-preset-value="8.5">8.5%</button>
                  </div>
                </div>
              </div>
              <div class="field-group">
                <label for="loanTerm">Loan Term</label>
                <select id="loanTerm">
                  <option value="36">36 months (3 yrs)</option>
                  <option value="48">48 months (4 yrs)</option>
                  <option value="60" selected>60 months (5 yrs)</option>
                  <option value="72">72 months (6 yrs)</option>
                </select>
              </div>
              <div class="action-row">
                <button id="copy-btn" class="btn btn-primary" type="button">Copy Summary</button>
                <button id="reset-btn" class="btn btn-secondary" type="button">Reset</button>
                ${fullGuideLink("auto-loan.html", "Compare Loan Terms")}
              </div>
            </section>
            <section class="panel" aria-live="polite">
              <h2>Monthly Car Payment</h2>
              <div class="highlight-result">
                <div class="highlight-label">Estimated Monthly Payment</div>
                <div id="out-monthly-payment" class="highlight-value">$587.31/mo</div>
              </div>
              <div class="stat-grid">
                <div class="stat-box"><div class="label">Financed Principal</div><div id="out-loan-amount" class="value">$30,080.00</div></div>
                <div class="stat-box"><div class="label">Total Interest</div><div id="out-total-interest" class="value">$5,158.60</div></div>
                <div class="stat-box"><div class="label">Sales Tax</div><div id="out-sales-tax" class="value">$2,080.00</div></div>
                <div class="stat-box"><div class="label">All-In Car Cost</div><div id="out-total-cost" class="value">$39,238.60</div></div>
              </div>
              <div id="donut-chart" class="chart-box"></div>
            </section>
          </div>`;

      case "rent-affordability":
        return `
          <div class="calc-layout">
            <section class="panel">
              <h2>Income &amp; Rent Guidelines</h2>
              <div class="field-group">
                <label for="annualIncome">Annual Gross Salary ($ USD)</label>
                <input id="annualIncome" type="number" min="0" step="1000" value="65000">
                <input type="range" data-sync="annualIncome" min="20000" max="250000" step="1000" value="65000" aria-label="Annual income slider">
                <div class="preset-row">
                  <button class="preset-btn" type="button" data-preset-target="annualIncome" data-preset-value="45000">$45k</button>
                  <button class="preset-btn active" type="button" data-preset-target="annualIncome" data-preset-value="65000">$65k</button>
                  <button class="preset-btn" type="button" data-preset-target="annualIncome" data-preset-value="85000">$85k</button>
                  <button class="preset-btn" type="button" data-preset-target="annualIncome" data-preset-value="110000">$110k</button>
                </div>
              </div>
              <div class="field-row">
                <div class="field-group">
                  <label for="monthlyDebts">Monthly Debts ($)</label>
                  <input id="monthlyDebts" type="number" min="0" step="50" value="350">
                  <input type="range" data-sync="monthlyDebts" min="0" max="3000" step="50" value="350" aria-label="Monthly debts slider">
                </div>
                <div class="field-group">
                  <label for="rentRatio">Target Share (%)</label>
                  <input id="rentRatio" type="number" min="5" max="70" step="1" value="30">
                  <div class="preset-row">
                    <button class="preset-btn" type="button" data-preset-target="rentRatio" data-preset-value="25">25%</button>
                    <button class="preset-btn active" type="button" data-preset-target="rentRatio" data-preset-value="30">30%</button>
                    <button class="preset-btn" type="button" data-preset-target="rentRatio" data-preset-value="35">35%</button>
                  </div>
                </div>
              </div>
              <div class="action-row">
                <button id="copy-btn" class="btn btn-primary" type="button">Copy Summary</button>
                <button id="reset-btn" class="btn btn-secondary" type="button">Reset</button>
                ${fullGuideLink("rent-affordability.html", "Salary-to-Rent Table")}
              </div>
            </section>
            <section class="panel" aria-live="polite">
              <h2>Recommended Rent Budget</h2>
              <div class="highlight-result">
                <div class="highlight-label">Max Monthly Rent</div>
                <div id="out-max-rent" class="highlight-value">$1,625.00/mo</div>
              </div>
              <div class="stat-grid">
                <div class="stat-box"><div class="label">Monthly Gross</div><div id="out-monthly-gross" class="value">$5,416.67</div></div>
                <div class="stat-box"><div class="label">Conservative (25%)</div><div id="out-conservative" class="value">$1,354.17</div></div>
                <div class="stat-box"><div class="label">40x Landlord Cap</div><div id="out-40x" class="value">$1,625.00</div></div>
                <div class="stat-box"><div class="label">Debt-Adjusted 36%</div><div id="out-dti" class="value">$1,600.00</div></div>
              </div>
              <div id="donut-chart" class="chart-box"></div>
              <p class="hint">Remaining gross after rent &amp; debt: <strong id="out-remaining">$3,441.67</strong>/mo</p>
            </section>
          </div>`;

      case "freelance-rate":
        return `
          <div class="calc-layout">
            <section class="panel">
              <h2>Freelance Targets</h2>
              <div class="field-group">
                <label for="targetNet">Target Annual Net ($ USD)</label>
                <input id="targetNet" type="number" min="0" step="1000" value="75000">
                <input type="range" data-sync="targetNet" min="20000" max="250000" step="2500" value="75000" aria-label="Target net slider">
              </div>
              <div class="field-row">
                <div class="field-group">
                  <label for="annualExpenses">Annual Expenses ($)</label>
                  <input id="annualExpenses" type="number" min="0" step="250" value="6000">
                  <input type="range" data-sync="annualExpenses" min="0" max="40000" step="500" value="6000" aria-label="Expenses slider">
                </div>
                <div class="field-group">
                  <label for="taxRate">Tax Reserve (%)</label>
                  <input id="taxRate" type="number" min="0" max="75" step="1" value="25">
                  <input type="range" data-sync="taxRate" min="0" max="50" step="1" value="25" aria-label="Tax rate slider">
                </div>
              </div>
              <div class="field-row">
                <div class="field-group">
                  <label for="billableHours">Billable Hrs / Week</label>
                  <input id="billableHours" type="number" min="1" max="80" step="1" value="25">
                  <input type="range" data-sync="billableHours" min="5" max="50" step="1" value="25" aria-label="Billable hours slider">
                </div>
                <div class="field-group">
                  <label for="workingWeeks">Working Weeks / Yr</label>
                  <input id="workingWeeks" type="number" min="1" max="52" step="1" value="48">
                </div>
              </div>
              <div class="action-row">
                <button id="copy-btn" class="btn btn-primary" type="button">Copy Summary</button>
                <button id="reset-btn" class="btn btn-secondary" type="button">Reset</button>
                ${fullGuideLink("freelance-rate.html", "Freelance Guide")}
              </div>
            </section>
            <section class="panel" aria-live="polite">
              <h2>Recommended Rate</h2>
              <div class="highlight-result">
                <div class="highlight-label">Minimum Hourly Rate</div>
                <div id="out-hourly" class="highlight-value">$90.00/hr</div>
              </div>
              <div class="stat-grid">
                <div class="stat-box"><div class="label">8-Hr Day Rate</div><div id="out-day" class="value">$720.00</div></div>
                <div class="stat-box"><div class="label">Weekly Revenue</div><div id="out-weekly" class="value">$2,250.00</div></div>
                <div class="stat-box"><div class="label">Monthly Revenue</div><div id="out-monthly" class="value">$9,000.00</div></div>
                <div class="stat-box"><div class="label">Annual Gross</div><div id="out-gross" class="value">$108,000.00</div></div>
                <div class="stat-box"><div class="label">Tax Reserve</div><div id="out-taxes" class="value">$27,000.00</div></div>
                <div class="stat-box"><div class="label">Billable Hrs / Yr</div><div id="out-hours" class="value">1,200 hrs</div></div>
              </div>
              <div id="donut-chart" class="chart-box"></div>
            </section>
          </div>`;

      case "tip-calculator":
        return `
          <div class="calc-layout">
            <section class="panel">
              <h2>Check Details</h2>
              <div class="field-group">
                <label for="billAmount">Total Bill ($ USD)</label>
                <input id="billAmount" type="number" min="0" step="0.5" value="85">
                <input type="range" data-sync="billAmount" min="5" max="500" step="1" value="85" aria-label="Bill slider">
              </div>
              <div class="field-group">
                <label for="tipPercent">Tip Percentage (%)</label>
                <input id="tipPercent" type="number" min="0" max="100" step="0.5" value="18">
                <input type="range" data-sync="tipPercent" min="0" max="40" step="1" value="18" aria-label="Tip percent slider">
                <div class="preset-row">
                  <button class="preset-btn" type="button" data-preset-target="tipPercent" data-preset-value="15">15%</button>
                  <button class="preset-btn active" type="button" data-preset-target="tipPercent" data-preset-value="18">18%</button>
                  <button class="preset-btn" type="button" data-preset-target="tipPercent" data-preset-value="20">20%</button>
                  <button class="preset-btn" type="button" data-preset-target="tipPercent" data-preset-value="22">22%</button>
                  <button class="preset-btn" type="button" data-preset-target="tipPercent" data-preset-value="25">25%</button>
                </div>
              </div>
              <div class="field-row">
                <div class="field-group">
                  <label for="peopleCount">Split Between</label>
                  <input id="peopleCount" type="number" min="1" max="50" step="1" value="2">
                  <input type="range" data-sync="peopleCount" min="1" max="12" step="1" value="2" aria-label="People slider">
                </div>
                <div class="field-group">
                  <label for="taxAmount">Sales Tax ($)</label>
                  <input id="taxAmount" type="number" min="0" step="0.25" value="6">
                </div>
              </div>
              <div class="field-group">
                <label class="checkbox-label">
                  <input id="tipBeforeTax" type="checkbox">
                  <span>Tip on pre-tax subtotal only</span>
                </label>
              </div>
              <div class="action-row">
                <button id="copy-btn" class="btn btn-primary" type="button">Copy Summary</button>
                <button id="reset-btn" class="btn btn-secondary" type="button">Reset</button>
                ${fullGuideLink("tip-calculator.html", "Tipping Guide")}
              </div>
            </section>
            <section class="panel" aria-live="polite">
              <h2>Split Summary</h2>
              <div class="highlight-result">
                <div class="highlight-label">Total Per Person</div>
                <div id="out-per-person" class="highlight-value">$50.15</div>
              </div>
              <div class="stat-grid">
                <div class="stat-box"><div class="label">Tip Per Person</div><div id="out-tip-person" class="value">$7.65</div></div>
                <div class="stat-box"><div class="label">Total Tip</div><div id="out-tip-total" class="value">$15.30</div></div>
                <div class="stat-box"><div class="label">Grand Total</div><div id="out-grand-total" class="value">$100.30</div></div>
                <div class="stat-box"><div class="label">Tipped Base</div><div id="out-tip-base" class="value">$85.00</div></div>
              </div>
              <div id="donut-chart" class="chart-box"></div>
            </section>
          </div>`;

      case "percentage-calculator":
        return `
          <div class="calc-layout">
            <section class="panel">
              <h2>Quick Percentage Solvers</h2>
              <div class="field-group">
                <label>1. What is X% of Y?</label>
                <div class="field-row">
                  <input id="pctOfPct" type="number" step="any" value="20" aria-label="Percentage">
                  <input id="pctOfVal" type="number" step="any" value="150" aria-label="Value">
                </div>
                <div class="stat-box" style="margin-top:0.5rem;"><div class="label">Result</div><div id="out-pct-of" class="value">30.00</div></div>
              </div>
              <div class="field-group">
                <label>2. X is what % of Y?</label>
                <div class="field-row">
                  <input id="partVal" type="number" step="any" value="45" aria-label="Part">
                  <input id="wholeVal" type="number" step="any" value="200" aria-label="Whole">
                </div>
                <div class="stat-box" style="margin-top:0.5rem;"><div class="label">Percentage</div><div id="out-what-pct" class="value">22.50%</div></div>
              </div>
              <div class="field-group" style="margin-bottom:0;">
                <label>3. % Increase / Decrease</label>
                <div class="field-row">
                  <input id="fromVal" type="number" step="any" value="80" aria-label="From">
                  <input id="toVal" type="number" step="any" value="100" aria-label="To">
                </div>
                <div class="stat-box" style="margin-top:0.5rem;"><div class="label">Change</div><div id="out-pct-change" class="value">+25.00% (+20.00)</div></div>
              </div>
            </section>
            <section class="panel" aria-live="polite">
              <h2>Retail Discount &amp; U.S. Sales Tax</h2>
              <div class="field-group">
                <label for="origPrice">Original Price ($ USD)</label>
                <input id="origPrice" type="number" min="0" step="1" value="120">
                <input type="range" data-sync="origPrice" min="5" max="1000" step="5" value="120" aria-label="Price slider">
              </div>
              <div class="field-row">
                <div class="field-group">
                  <label for="discountPct">Discount (%)</label>
                  <input id="discountPct" type="number" min="0" max="100" step="1" value="25">
                  <input type="range" data-sync="discountPct" min="0" max="80" step="5" value="25" aria-label="Discount slider">
                </div>
                <div class="field-group">
                  <label for="salesTaxPct">Sales Tax (%)</label>
                  <input id="salesTaxPct" type="number" min="0" max="20" step="0.25" value="7.5">
                </div>
              </div>
              <div class="highlight-result">
                <div class="highlight-label">Final Checkout Price</div>
                <div id="out-final-price" class="highlight-value">$96.75</div>
              </div>
              <div class="stat-grid">
                <div class="stat-box"><div class="label">Sale Price</div><div id="out-sale-price" class="value">$90.00</div></div>
                <div class="stat-box"><div class="label">You Save</div><div id="out-savings" class="value">$30.00</div></div>
                <div class="stat-box"><div class="label">Sales Tax</div><div id="out-tax" class="value">$6.75</div></div>
              </div>
              <div class="action-row">
                <button id="copy-btn" class="btn btn-primary" type="button">Copy Summary</button>
                <button id="reset-btn" class="btn btn-secondary" type="button">Reset</button>
                ${fullGuideLink("percentage-calculator.html", "Tax & Discount Guide")}
              </div>
            </section>
          </div>`;
    }
    return "";
  }

  function initHubApp() {
    const tabBar = document.getElementById("spa-tab-bar");
    const workspace = document.getElementById("spa-workspace");
    if (!tabBar || !workspace || !window.QuickCalcEngine) return;

    tabBar.innerHTML = TABS.map(
      (t) => `<button class="tab-pill" type="button" role="tab" data-tab-id="${t.id}">${t.icon}<span>${t.label}</span></button>`
    ).join("");

    const activateTab = (tabId) => {
      const valid = TABS.some((t) => t.id === tabId) ? tabId : TABS[0].id;
      tabBar.querySelectorAll("[data-tab-id]").forEach((btn) => {
        const isActive = btn.dataset.tabId === valid;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });
      workspace.innerHTML = getTemplate(valid);
      window.QuickCalcEngine.initCalculatorByType(valid);
    };

    tabBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tab-id]");
      if (!btn) return;
      const id = btn.dataset.tabId;
      activateTab(id);
      try {
        history.replaceState(null, "", `#${id}`);
      } catch (_) {}
    });

    document.addEventListener("click", (e) => {
      const jumpBtn = e.target.closest("[data-open-tab]");
      if (!jumpBtn) return;
      e.preventDefault();
      const id = jumpBtn.dataset.openTab;
      activateTab(id);
      workspace.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    const filterInput = document.getElementById("tool-search");
    if (filterInput) {
      const cards = Array.from(document.querySelectorAll("[data-tool-card]"));
      const emptyState = document.getElementById("empty-search");
      filterInput.addEventListener("input", () => {
        const query = filterInput.value.trim().toLowerCase();
        let visibleCount = 0;
        cards.forEach((card) => {
          const match =
            !query ||
            card.textContent.toLowerCase().includes(query) ||
            (card.dataset.keywords || "").toLowerCase().includes(query);
          card.classList.toggle("hidden", !match);
          if (match) visibleCount += 1;
        });
        if (emptyState) emptyState.classList.toggle("hidden", visibleCount > 0);
      });
    }

    const hashId = (window.location.hash || "").replace("#", "");
    activateTab(hashId || "hourly-to-salary");
  }

  document.addEventListener("DOMContentLoaded", initHubApp);
})();
