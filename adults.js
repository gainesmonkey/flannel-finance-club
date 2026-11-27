// After Hours: Adults Only (Parents Lounge)
// 4 Genuine, Replayable Adult Money Labs included free inside the $29 Family Pass.

export const ADULT_LABS = [
  {
    id: "leak-audit",
    hostId: "montey",
    hostName: "Montey",
    title: "The Household Leak & Lifestyle Creep Audit",
    tag: "FREE Parent Preview",
    freeLab: true,
    summary:
      "Quick-tap forgotten subscriptions, delivery markups, and auto-renews to calculate your 10-year and 20-year 8% opportunity cost and generate a Weekend Cancel Hitlist."
  },
  {
    id: "coast-fire",
    hostId: "ollie",
    hostName: "Ollie",
    title: "Coast-FIRE & College Fund Time Machine",
    tag: "Founding Family Pass",
    freeLab: false,
    summary:
      "Compare 401(k) employer match, Roth IRA boosts, 529 vs. taxable college savings, and Extra Mortgage Payment vs. Investing side by side."
  },
  {
    id: "debt-showdown",
    hostId: "syd",
    hostName: "Syd",
    title: "Debt Avalanche vs. Snowball Showdown",
    tag: "Founding Family Pass",
    freeLab: false,
    summary:
      "Plug in up to 4 debts (or load realistic presets) to compare exact payoff dates, total interest saved, and payoff order between Avalanche and Snowball."
  },
  {
    id: "money-playbook",
    hostId: "gabe",
    hostName: "Gabe",
    title: "The 'Actually Talk to Your Kids About Money' Playbook",
    tag: "Founding Family Pass",
    freeLab: false,
    summary:
      "Honest, funny, zero-preach scripts for 'Are we rich?', allowance vs. chores, teen debit cards, first car matching deals, and age-filtered dinner prompts."
  }
];

function fvMonthly(monthly, annualRatePct, years) {
  const r = annualRatePct / 100 / 12;
  const n = years * 12;
  if (r === 0) return monthly * n;
  return monthly * ((Math.pow(1 + r, n) - 1) / r);
}

function fvLumpAndMonthly(startBal, monthly, annualRatePct, years) {
  const r = annualRatePct / 100 / 12;
  const n = years * 12;
  if (n <= 0) return startBal;
  if (r === 0) return startBal + monthly * n;
  return startBal * Math.pow(1 + r, n) + monthly * ((Math.pow(1 + r, n) - 1) / r);
}

function fmtMoney(n) {
  return "$" + Math.round(n).toLocaleString();
}

export function mountAdultLab(container, labId, { onComplete, onBack }) {
  const lab = ADULT_LABS.find((l) => l.id === labId);
  if (!lab) return;

  container.classList.remove("hidden");
  container.innerHTML = `
    <div class="stage-header">
      <div class="stage-host">
        <img src="assets/characters/${lab.hostId}.jpg" alt="${lab.hostName}" />
        <div>
          <span class="eyebrow dark">After Hours Lab | Hosted by ${lab.hostName}</span>
          <h2 style="margin: 0;">${lab.title}</h2>
        </div>
      </div>
      <button class="btn btn-ghost" id="stage-back-btn">Back to After Hours Labs</button>
    </div>
    <div id="mission-body"></div>
  `;

  container.querySelector("#stage-back-btn").addEventListener("click", onBack);
  const body = container.querySelector("#mission-body");

  if (labId === "leak-audit") renderLeakAuditLab(body, onComplete);
  if (labId === "coast-fire") renderCoastFireLab(body, onComplete);
  if (labId === "debt-showdown") renderDebtShowdownLab(body, onComplete);
  if (labId === "money-playbook") renderMoneyPlaybookLab(body, onComplete);
}

/* =========================================================
   ADULT LAB 1 (FREE): HOUSEHOLD LEAK & LIFESTYLE CREEP AUDIT
   ========================================================= */
function renderLeakAuditLab(body, onComplete) {
  const presets = [
    { id: "stream-extra", label: "2 Extra Streaming Services Nobody Watches", monthly: 34, category: "Subscriptions", checked: true },
    { id: "delivery-markup", label: "Food Delivery Fees, Tips & Menu Markups (2x/wk)", monthly: 110, category: "Convenience Creep", checked: true },
    { id: "gym-ghost", label: "Unused Gym or Fitness App Membership", monthly: 45, category: "Subscriptions", checked: false },
    { id: "cloud-apps", label: "Forgotten Phone Apps, Photo Storage & Auto-Renews", monthly: 24, category: "Auto-Renews", checked: true },
    { id: "impulse-boxes", label: "Late-Night One-Click Cart & Mystery Add-Ons", monthly: 75, category: "Lifestyle Creep", checked: false },
    { id: "coffee-runs", label: "Drive-Thru Coffee & Snack Runs (3x/wk)", monthly: 65, category: "Convenience Creep", checked: false },
    { id: "cable-bundle", label: "Bloated Cable / Wireless Add-On Fees", monthly: 55, category: "Bills", checked: false },
    { id: "kids-subs", label: "Forgotten Kids Gaming Passes & In-App Trials", monthly: 28, category: "Family Apps", checked: true }
  ];

  let items = presets.map((p) => ({ ...p }));
  let customName = "";
  let customCost = "";
  let copied = false;
  let awarded = false;

  function draw() {
    const active = items.filter((i) => i.checked && i.monthly > 0);
    const monthlyTotal = active.reduce((s, i) => s + i.monthly, 0);
    const annualTotal = monthlyTotal * 12;
    const yr10 = fvMonthly(monthlyTotal, 8, 10);
    const yr20 = fvMonthly(monthlyTotal, 8, 20);
    const hitlist = [...active].sort((a, b) => b.monthly - a.monthly);

    body.innerHTML = `
      <p><strong>Montey's After-Hours Note:</strong> No judgment here. Tap the sneaky household leaks that look suspiciously familiar, tweak any monthly dollar amount, and watch what 8% compounding does to them over 10 and 20 years.</p>

      <div class="meter-bar-grid meter-4">
        <div class="stat-box">
          <span>Monthly Leak</span>
          <strong style="color:#b83227;">${fmtMoney(monthlyTotal)}/mo</strong>
        </div>
        <div class="stat-box">
          <span>Annual Drain</span>
          <strong style="color:#b83227;">${fmtMoney(annualTotal)}/yr</strong>
        </div>
        <div class="stat-box">
          <span>10-Yr Cost @ 8%</span>
          <strong style="color:#24553a;">${fmtMoney(yr10)}</strong>
        </div>
        <div class="stat-box">
          <span>20-Yr Cost @ 8%</span>
          <strong style="color:#24553a;">${fmtMoney(yr20)}</strong>
        </div>
      </div>

      <div class="leak-grid">
        ${items
          .map(
            (item) => `
          <div class="leak-row ${item.checked ? "active" : ""}">
            <label class="leak-check">
              <input type="checkbox" data-toggle="${item.id}" ${item.checked ? "checked" : ""} />
              <div>
                <strong>${item.label}</strong>
                <div class="small-note">${item.category} | ${fmtMoney(item.monthly * 12)}/yr</div>
              </div>
            </label>
            <div class="leak-amt-wrap">
              <span>$</span>
              <input type="number" min="0" max="2000" step="5" value="${item.monthly}" data-amt="${item.id}" aria-label="Monthly cost for ${item.label}" />
              <span>/mo</span>
            </div>
          </div>
        `
          )
          .join("")}
      </div>

      <div class="custom-add-bar">
        <input type="text" id="custom-leak-name" placeholder="Add your own leak (e.g. Car Wash Club)" value="${customName}" />
        <input type="number" id="custom-leak-cost" placeholder="$/mo" min="1" max="2000" value="${customCost}" />
        <button class="btn btn-secondary" id="add-custom-leak-btn">Add Leak</button>
      </div>

      <div class="hitlist-panel">
        <div class="panel-head" style="margin-bottom:12px;">
          <div>
            <span class="eyebrow dark">Your Action Plan</span>
            <h3 style="margin:0;">Weekend Cancel Hitlist</h3>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-primary" id="copy-hitlist-btn">${copied ? "Hitlist Copied!" : "Copy Hitlist"}</button>
            <button class="btn btn-ghost" id="print-hitlist-btn">Print Hitlist</button>
          </div>
        </div>
        ${
          hitlist.length === 0
            ? `<p class="small-note">Zero leaks selected. Either your budget is Fort Knox, or tap a few items above to build your hitlist.</p>`
            : `
              <ol class="hitlist-items">
                ${hitlist
                  .map(
                    (h) => `
                  <li>
                    <strong>${h.label}</strong>
                    <span>Cut ${fmtMoney(h.monthly)}/mo (${fmtMoney(h.monthly * 12)}/yr | ${fmtMoney(fvMonthly(h.monthly, 8, 20))} in 20 yrs)</span>
                  </li>
                `
                  )
                  .join("")}
              </ol>
              <p class="small-note" style="margin-top:12px;"><strong>Fun perspective:</strong> Canceling just your top item pays for the $29 Flannel Finance Club Founding Family Pass in about ${Math.max(1, Math.round((29 / (hitlist[0].monthly / 30))))} days.</p>
            `
        }
      </div>
    `;

    body.querySelectorAll("[data-toggle]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const it = items.find((i) => i.id === cb.dataset.toggle);
        if (it) it.checked = cb.checked;
        copied = false;
        if (!awarded) {
          awarded = true;
          onComplete("adult-leak-audit", 150, monthlyTotal, "A");
        }
        draw();
      });
    });

    body.querySelectorAll("[data-amt]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const it = items.find((i) => i.id === inp.dataset.amt);
        if (it) it.monthly = Math.max(0, Number(inp.value) || 0);
        copied = false;
        draw();
      });
    });

    body.querySelector("#add-custom-leak-btn").addEventListener("click", () => {
      const nameVal = body.querySelector("#custom-leak-name").value.trim();
      const costVal = Number(body.querySelector("#custom-leak-cost").value);
      if (!nameVal || !costVal || costVal <= 0) return;
      items.push({
        id: "custom-" + Date.now(),
        label: nameVal,
        monthly: costVal,
        category: "Custom",
        checked: true
      });
      customName = "";
      customCost = "";
      copied = false;
      if (!awarded) {
        awarded = true;
        onComplete("adult-leak-audit", 150, monthlyTotal + costVal, "S");
      }
      draw();
    });

    body.querySelector("#copy-hitlist-btn").addEventListener("click", () => {
      const lines = [
        "FLANNEL FINANCE CLUB: WEEKEND CANCEL HITLIST",
        `Total Monthly Leak: ${fmtMoney(monthlyTotal)}/mo (${fmtMoney(annualTotal)}/yr)`,
        `20-Year 8% Opportunity Cost: ${fmtMoney(yr20)}`,
        "",
        ...hitlist.map((h, i) => `${i + 1}. [ ] ${h.label} - ${fmtMoney(h.monthly)}/mo (${fmtMoney(h.monthly * 12)}/yr)`)
      ];
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lines.join("\n")).catch(() => {});
      }
      copied = true;
      if (!awarded) {
        awarded = true;
        onComplete("adult-leak-audit", 150, monthlyTotal, "S");
      }
      draw();
    });

    body.querySelector("#print-hitlist-btn").addEventListener("click", () => {
      const win = window.open("", "_blank", "width=720,height=640");
      if (!win) return;
      win.document.write(`
        <html><head><title>Weekend Cancel Hitlist - Flannel Finance Club</title>
        <style>body{font-family:system-ui,sans-serif;padding:32px;color:#2a1d15;}h1{margin:0 0 6px;}li{margin:10px 0;font-size:16px;}</style>
        </head><body>
        <h1>Weekend Cancel Hitlist</h1>
        <p><strong>Monthly Rescued:</strong> ${fmtMoney(monthlyTotal)}/mo | <strong>Annual:</strong> ${fmtMoney(annualTotal)}/yr | <strong>20-Yr @ 8%:</strong> ${fmtMoney(yr20)}</p>
        <ol>${hitlist.map((h) => `<li><strong>[ ] ${h.label}</strong> (${fmtMoney(h.monthly)}/mo | ${fmtMoney(h.monthly * 12)}/yr)</li>`).join("")}</ol>
        <p style="margin-top:24px;color:#6c5343;">Generated at flannelfinanceclub.com</p>
        </body></html>
      `);
      win.document.close();
      win.print();
    });
  }

  draw();
}

/* =========================================================
   ADULT LAB 2: COAST-FIRE & COLLEGE FUND TIME MACHINE
   ========================================================= */
function renderCoastFireLab(body, onComplete) {
  let currentAge = 36;
  let retireAge = 62;
  let currentSaved = 85000;
  let salary = 95000;
  let matchPct = 4;
  let monthlyContrib = 650;
  let rothMonthly = 300;
  let childAge = 7;
  let collegeMonthly = 200;
  let extraMonthly = 350;
  let mortgageRate = 6.25;
  let awarded = false;

  function draw() {
    const yearsToRetire = Math.max(5, retireAge - currentAge);
    const matchMonthly = (salary * (matchPct / 100)) / 12;
    const totalInvestMonthly = monthlyContrib + matchMonthly + rothMonthly;
    const realReturn = 7.5;

    const projectedAtRetire = fvLumpAndMonthly(currentSaved, totalInvestMonthly, realReturn, yearsToRetire);
    const coastOnly = currentSaved * Math.pow(1 + realReturn / 100, yearsToRetire);
    const targetNestEgg = 1500000;
    const coastNumberToday = targetNestEgg / Math.pow(1 + realReturn / 100, yearsToRetire);
    const coastGap = Math.max(0, coastNumberToday - currentSaved);
    const safeAnnualDraw = projectedAtRetire * 0.04;

    // 529 vs Taxable college comparison to age 18
    const collegeYears = Math.max(1, 18 - childAge);
    const col529 = fvMonthly(collegeMonthly, 7.5, collegeYears);
    const colContrib = collegeMonthly * 12 * collegeYears;
    const colTaxableGain = (col529 - colContrib) * 0.85;
    const colTaxableNet = colContrib + colTaxableGain;
    const taxSaved529 = col529 - colTaxableNet;

    // Extra mortgage payment vs investing over 15 years
    const horizon = 15;
    const extraInvestFV = fvMonthly(extraMonthly, 8.0, horizon);
    const extraMortgageSaved = fvMonthly(extraMonthly, mortgageRate, horizon);
    const spread = extraInvestFV - extraMortgageSaved;

    const maxBar = Math.max(projectedAtRetire, targetNestEgg, 1);

    body.innerHTML = `
      <p><strong>Ollie's After-Hours Note:</strong> Real adult levers without the Wall Street jargon. Adjust your household numbers below to see your Coast-FIRE runway, 529 tax edge, and Extra Mortgage vs. Investing math.</p>

      <div class="slider-grid">
        <div class="slider-card">
          <label><strong>Your Age: ${currentAge} (Retire at ${retireAge})</strong></label>
          <input type="range" id="cf-age" min="24" max="55" step="1" value="${currentAge}" />
          <label style="display:block; margin-top:8px;"><strong>Target Retire Age: ${retireAge}</strong></label>
          <input type="range" id="cf-retire" min="50" max="70" step="1" value="${retireAge}" />
        </div>
        <div class="slider-card">
          <label><strong>Current Invested Portfolio: ${fmtMoney(currentSaved)}</strong></label>
          <input type="range" id="cf-saved" min="0" max="600000" step="10000" value="${currentSaved}" />
          <label style="display:block; margin-top:8px;"><strong>401(k) Match: ${matchPct}% (${fmtMoney(matchMonthly)}/mo free)</strong></label>
          <input type="range" id="cf-match" min="0" max="8" step="1" value="${matchPct}" />
        </div>
        <div class="slider-card">
          <label><strong>Monthly 401(k)/Brokerage: ${fmtMoney(monthlyContrib)}/mo</strong></label>
          <input type="range" id="cf-contrib" min="100" max="3000" step="50" value="${monthlyContrib}" />
          <label style="display:block; margin-top:8px;"><strong>Monthly Roth IRA Boost: ${fmtMoney(rothMonthly)}/mo</strong></label>
          <input type="range" id="cf-roth" min="0" max="1166" step="50" value="${rothMonthly}" />
        </div>
      </div>

      <div class="chart-box">
        <h3 style="margin-bottom:10px;">1. Retirement & Coast-FIRE Snapshot (7.5% Real Growth)</h3>
        <div class="meter-bar-grid">
          <div class="stat-box">
            <span>Projected at Age ${retireAge}</span>
            <strong style="color:#24553a;">${fmtMoney(projectedAtRetire)}</strong>
          </div>
          <div class="stat-box">
            <span>Coast-FIRE Number Today</span>
            <strong>${fmtMoney(coastNumberToday)}</strong>
          </div>
          <div class="stat-box">
            <span>Est. 4% Annual Income</span>
            <strong style="color:#243b55;">${fmtMoney(safeAnnualDraw)}/yr</strong>
          </div>
        </div>
        <div style="margin-top:12px;">
          <div style="display:flex; justify-content:space-between; font-weight:700; margin-bottom:4px;">
            <span>Current Path (${fmtMoney(totalInvestMonthly)}/mo total incl. match)</span>
            <span>${fmtMoney(projectedAtRetire)}</span>
          </div>
          <div class="bar-track"><div class="bar-fill green" style="width:${Math.min(100, Math.round((projectedAtRetire / maxBar) * 100))}%"></div></div>
          <div style="display:flex; justify-content:space-between; font-weight:700; margin:10px 0 4px;">
            <span>If You Stopped Contributing Today (Pure Coast)</span>
            <span>${fmtMoney(coastOnly)}</span>
          </div>
          <div class="bar-track"><div class="bar-fill gold" style="width:${Math.min(100, Math.round((coastOnly / maxBar) * 100))}%"></div></div>
        </div>
        <p class="small-note" style="margin-top:10px;">
          ${
            coastGap === 0
              ? "<strong>You have already hit Coast-FIRE for a $1.5M target!</strong> Even if you slowed contributions later, compounding does the heavy lifting."
              : `You are <strong>${fmtMoney(coastGap)}</strong> away from Coast-FIRE for a $1.5M age-${retireAge} target. Employer match alone adds <strong>${fmtMoney(matchMonthly * 12)}/year</strong> in free fuel.`
          }
        </p>
      </div>

      <div class="adult-two-col">
        <div class="chart-box" style="margin:0;">
          <h3>2. 529 Plan vs. Taxable College Account</h3>
          <div class="slider-card" style="margin-bottom:12px;">
            <label><strong>Child's Age: ${childAge} (${collegeYears} yrs to 18)</strong></label>
            <input type="range" id="cf-child-age" min="0" max="15" step="1" value="${childAge}" />
            <label style="display:block; margin-top:8px;"><strong>Monthly College Deposit: ${fmtMoney(collegeMonthly)}/mo</strong></label>
            <input type="range" id="cf-college" min="50" max="800" step="25" value="${collegeMonthly}" />
          </div>
          <div class="statement-list" style="margin:0;">
            <div class="statement-row canceled"><div><strong>529 Tax-Free Growth</strong><div class="small-note">Zero federal tax on qualified college or Roth rollover</div></div><strong>${fmtMoney(col529)}</strong></div>
            <div class="statement-row"><div><strong>Taxable Brokerage (Est. 15% Cap Gains)</strong><div class="small-note">Flexible for any use, taxed on gains</div></div><strong>${fmtMoney(colTaxableNet)}</strong></div>
          </div>
          <p class="small-note" style="margin-top:10px;">529 tax shield saves roughly <strong>${fmtMoney(taxSaved529)}</strong> by age 18.</p>
        </div>

        <div class="chart-box" style="margin:0;">
          <h3>3. Extra Mortgage Payment vs. Investing (15 Yrs)</h3>
          <div class="slider-card" style="margin-bottom:12px;">
            <label><strong>Extra Monthly Cash: ${fmtMoney(extraMonthly)}/mo</strong></label>
            <input type="range" id="cf-extra" min="100" max="1500" step="50" value="${extraMonthly}" />
            <label style="display:block; margin-top:8px;"><strong>Mortgage Interest Rate: ${mortgageRate.toFixed(2)}%</strong></label>
            <input type="range" id="cf-mort" min="2.75" max="8.0" step="0.25" value="${mortgageRate}" />
          </div>
          <div class="statement-list" style="margin:0;">
            <div class="statement-row ${spread >= 0 ? "canceled" : ""}"><div><strong>Invest Extra @ 8.0% Avg</strong><div class="small-note">Higher historical upside, market swings</div></div><strong>${fmtMoney(extraInvestFV)}</strong></div>
            <div class="statement-row ${spread < 0 ? "canceled" : ""}"><div><strong>Pay Down ${mortgageRate.toFixed(2)}% Mortgage</strong><div class="small-note">Guaranteed tax-free return + peace of mind</div></div><strong>${fmtMoney(extraMortgageSaved)}</strong></div>
          </div>
          <p class="small-note" style="margin-top:10px;">
            ${
              spread >= 0
                ? `Investing leads by <strong>${fmtMoney(spread)}</strong> over 15 years, though paying off a ${mortgageRate.toFixed(2)}% rate buys guaranteed peace of mind.`
                : `At ${mortgageRate.toFixed(2)}%, paying down the mortgage beats 8% investing on a risk-adjusted basis!`
            }
          </p>
        </div>
      </div>

      <div style="margin-top:18px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
        <span class="small-note">Educational planning simulator only, not individualized investment or tax advice.</span>
        <button class="btn btn-primary" id="cf-save-btn">Log Family Plan (+150 Coins)</button>
      </div>
      <div id="cf-saved-msg" class="small-note" style="font-weight:700; color:#24553a; margin-top:8px;"></div>
    `;

    const bind = (id, setter) => {
      body.querySelector(id).addEventListener("input", (e) => {
        setter(Number(e.target.value));
        draw();
      });
    };
    bind("#cf-age", (v) => { currentAge = v; if (retireAge <= currentAge + 4) retireAge = Math.min(70, currentAge + 5); });
    bind("#cf-retire", (v) => { retireAge = Math.max(currentAge + 5, v); });
    bind("#cf-saved", (v) => { currentSaved = v; });
    bind("#cf-match", (v) => { matchPct = v; });
    bind("#cf-contrib", (v) => { monthlyContrib = v; });
    bind("#cf-roth", (v) => { rothMonthly = v; });
    bind("#cf-child-age", (v) => { childAge = v; });
    bind("#cf-college", (v) => { collegeMonthly = v; });
    bind("#cf-extra", (v) => { extraMonthly = v; });
    bind("#cf-mort", (v) => { mortgageRate = v; });

    body.querySelector("#cf-save-btn").addEventListener("click", () => {
      if (!awarded) {
        awarded = true;
        onComplete("adult-coast-fire", 150, Math.round(projectedAtRetire / 1000), "S");
      }
      body.querySelector("#cf-saved-msg").textContent = "Nice work! Your Coast-FIRE & College Lab badge is logged and +150 Banana Coins added.";
    });
  }

  draw();
}

/* =========================================================
   ADULT LAB 3: DEBT AVALANCHE VS. SNOWBALL SHOWDOWN
   ========================================================= */
function simulatePayoff(debts, extraMonthly, strategy) {
  const list = debts
    .filter((d) => d.balance > 0)
    .map((d) => ({ ...d, bal: d.balance, paidMonth: null }));
  if (list.length === 0) return { months: 0, totalInterest: 0, order: [] };

  let month = 0;
  let totalInterest = 0;
  const order = [];
  const maxMonths = 480;

  while (list.some((d) => d.bal > 0.01) && month < maxMonths) {
    month += 1;
    // Accrue monthly interest
    for (const d of list) {
      if (d.bal > 0) {
        const interest = d.bal * (d.apr / 100 / 12);
        d.bal += interest;
        totalInterest += interest;
      }
    }

    // Determine target order
    const active = list.filter((d) => d.bal > 0.01);
    active.sort((a, b) => (strategy === "avalanche" ? b.apr - a.apr || a.bal - b.bal : a.bal - b.bal || b.apr - a.apr));

    // Freed minimums from already paid debts roll into snowball/avalanche pool
    let extraPool = extraMonthly;
    for (const d of list) {
      if (d.bal <= 0.01) extraPool += d.min;
    }

    // Pay minimums first
    for (const d of active) {
      const pay = Math.min(d.bal, Math.max(d.min, 10));
      d.bal -= pay;
      if (d.bal <= 0.01) {
        extraPool += Math.max(0, d.min - pay);
        d.bal = 0;
        if (!d.paidMonth) {
          d.paidMonth = month;
          order.push({ name: d.name, month });
        }
      }
    }

    // Apply extraPool to top priority targets
    for (const d of active) {
      if (extraPool <= 0.01) break;
      if (d.bal <= 0.01) continue;
      const pay = Math.min(d.bal, extraPool);
      d.bal -= pay;
      extraPool -= pay;
      if (d.bal <= 0.01) {
        d.bal = 0;
        if (!d.paidMonth) {
          d.paidMonth = month;
          order.push({ name: d.name, month });
        }
      }
    }
  }

  return { months: month, totalInterest, order };
}

function addMonthsLabel(months) {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function renderDebtShowdownLab(body, onComplete) {
  const PRESETS = {
    family: [
      { name: "Store Credit Card", balance: 2200, apr: 26.9, min: 65 },
      { name: "Main Visa Card", balance: 6400, apr: 21.5, min: 165 },
      { name: "Family SUV Loan", balance: 14500, apr: 6.9, min: 340 },
      { name: "Medical Payment Plan", balance: 1100, apr: 0.0, min: 60 }
    ],
    auto: [
      { name: "Travel Rewards Card", balance: 4800, apr: 24.0, min: 130 },
      { name: "Truck Loan", balance: 18500, apr: 8.5, min: 410 },
      { name: "Home Repair Line", balance: 3200, apr: 14.9, min: 95 },
      { name: "Furniture 0% Promo", balance: 1500, apr: 19.9, min: 75 }
    ],
    student: [
      { name: "Credit Card A", balance: 3600, apr: 25.4, min: 105 },
      { name: "Student Loan 1", balance: 9200, apr: 6.5, min: 130 },
      { name: "Student Loan 2", balance: 5400, apr: 4.8, min: 85 },
      { name: "Small Personal Loan", balance: 1900, apr: 13.5, min: 80 }
    ]
  };

  let debts = PRESETS.family.map((d) => ({ ...d }));
  let extraMonthly = 250;
  let awarded = false;

  function draw() {
    const avalanche = simulatePayoff(debts, extraMonthly, "avalanche");
    const snowball = simulatePayoff(debts, extraMonthly, "snowball");
    const minOnly = simulatePayoff(debts, 0, "avalanche");
    const totalDebt = debts.reduce((s, d) => s + (Number(d.balance) || 0), 0);
    const interestSavedVsSnowball = Math.max(0, snowball.totalInterest - avalanche.totalInterest);
    const interestSavedVsMin = Math.max(0, minOnly.totalInterest - avalanche.totalInterest);
    const monthsSavedVsMin = Math.max(0, minOnly.months - avalanche.months);

    body.innerHTML = `
      <p><strong>Syd's After-Hours Note:</strong> Avalanche attacks the highest APR first (pure math champion). Snowball wipes out the smallest balance first (fast dopamine wins). Plug in up to 4 debts or test a preset below.</p>

      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:16px;">
        <button class="btn btn-ghost" data-preset="family">Preset: Young Family Reset</button>
        <button class="btn btn-ghost" data-preset="auto">Preset: Auto + Card Crunch</button>
        <button class="btn btn-ghost" data-preset="student">Preset: Student + Credit Mix</button>
      </div>

      <div class="debt-table">
        <div class="debt-head">
          <span>Debt Name</span>
          <span>Balance ($)</span>
          <span>APR (%)</span>
          <span>Min Payment ($)</span>
        </div>
        ${debts
          .map(
            (d, i) => `
          <div class="debt-row">
            <input type="text" value="${d.name}" data-debt="${i}" data-field="name" />
            <input type="number" min="0" step="100" value="${d.balance}" data-debt="${i}" data-field="balance" />
            <input type="number" min="0" max="40" step="0.1" value="${d.apr}" data-debt="${i}" data-field="apr" />
            <input type="number" min="0" step="10" value="${d.min}" data-debt="${i}" data-field="min" />
          </div>
        `
          )
          .join("")}
      </div>

      <div class="slider-card" style="margin:16px 0;">
        <label><strong>Extra Monthly Attack Cash: ${fmtMoney(extraMonthly)}/mo</strong> (Total Debt: ${fmtMoney(totalDebt)})</label>
        <input type="range" id="debt-extra" min="0" max="1500" step="25" value="${extraMonthly}" />
      </div>

      <div class="adult-two-col">
        <div class="chart-box" style="margin:0; border-color:#24553a; border-width:2px;">
          <span class="mission-badge-tag done">Lowest Interest Winner</span>
          <h3 style="margin:8px 0 4px;">Debt Avalanche (Highest APR First)</h3>
          <div class="meter-bar-grid" style="grid-template-columns:1fr 1fr; margin:10px 0;">
            <div class="stat-box"><span>Debt-Free Date</span><strong>${addMonthsLabel(avalanche.months)}</strong></div>
            <div class="stat-box"><span>Total Interest</span><strong style="color:#24553a;">${fmtMoney(avalanche.totalInterest)}</strong></div>
          </div>
          <p class="small-note"><strong>Payoff Order:</strong> ${avalanche.order.map((o) => `${o.name} (Mo ${o.month})`).join(" -> ")}</p>
        </div>

        <div class="chart-box" style="margin:0;">
          <span class="mission-badge-tag">Fastest First Win</span>
          <h3 style="margin:8px 0 4px;">Debt Snowball (Smallest Balance First)</h3>
          <div class="meter-bar-grid" style="grid-template-columns:1fr 1fr; margin:10px 0;">
            <div class="stat-box"><span>Debt-Free Date</span><strong>${addMonthsLabel(snowball.months)}</strong></div>
            <div class="stat-box"><span>Total Interest</span><strong style="color:#b83227;">${fmtMoney(snowball.totalInterest)}</strong></div>
          </div>
          <p class="small-note"><strong>Payoff Order:</strong> ${snowball.order.map((o) => `${o.name} (Mo ${o.month})`).join(" -> ")}</p>
        </div>
      </div>

      <div class="mission-reward-box" style="margin-top:18px;">
        <h3 style="margin-bottom:6px;">Showdown Verdict</h3>
        <p style="margin:0 0 8px;">Adding <strong>${fmtMoney(extraMonthly)}/mo</strong> with the Avalanche strategy saves you <strong>${fmtMoney(interestSavedVsMin)}</strong> in interest and cuts <strong>${monthsSavedVsMin} months</strong> off your payoff date compared to paying minimums only.</p>
        <p style="margin:0;" class="small-note">Avalanche beats Snowball by <strong>${fmtMoney(interestSavedVsSnowball)}</strong> in interest. If Snowball keeps you pumped up with a quick first win, the best plan is always the one you actually finish.</p>
        <button class="btn btn-primary" id="debt-log-btn" style="margin-top:12px;">Lock In My Debt-Free Plan (+150 Coins)</button>
        <span id="debt-log-msg" class="small-note" style="margin-left:10px; font-weight:700; color:#24553a;"></span>
      </div>
    `;

    body.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        debts = PRESETS[btn.dataset.preset].map((d) => ({ ...d }));
        draw();
      });
    });

    body.querySelectorAll("[data-debt]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const idx = Number(inp.dataset.debt);
        const field = inp.dataset.field;
        debts[idx][field] = field === "name" ? inp.value : Math.max(0, Number(inp.value) || 0);
        draw();
      });
    });

    body.querySelector("#debt-extra").addEventListener("input", (e) => {
      extraMonthly = Number(e.target.value);
      draw();
    });

    body.querySelector("#debt-log-btn").addEventListener("click", () => {
      if (!awarded) {
        awarded = true;
        onComplete("adult-debt-showdown", 150, Math.round(interestSavedVsMin), "S");
      }
      body.querySelector("#debt-log-msg").textContent = "Plan logged! +150 Banana Coins added to your Clubhouse.";
    });
  }

  draw();
}

/* =========================================================
   ADULT LAB 4: "ACTUALLY TALK TO YOUR KIDS ABOUT MONEY" PLAYBOOK
   ========================================================= */
function renderMoneyPlaybookLab(body, onComplete) {
  let track = "kids";
  let promptIdx = 0;
  let awarded = false;

  const SCRIPTS = {
    kids: [
      {
        topic: "The Classic Curveball: 'Are we rich?'",
        realTalk: "Kids ask this right after seeing a classmate's giant trampoline or a shiny sports car. They are really asking: 'Are we safe, and why did you say no to that toy?'",
        script: "'We are rich in the stuff that matters most, and we work hard to stay on a smart money plan. Having enough means choosing what we spend on purpose instead of buying everything we see.'",
        avoid: "Saying 'We are broke!' (creates kid anxiety) or 'None of your business!' (makes money taboo)."
      },
      {
        topic: "Allowance vs. Chores (Without Turning Into a Tax Collector)",
        realTalk: "Split chores into two clear lanes so kids do not demand $5 every time they brush their teeth.",
        script: "'Making your bed and clearing your plate are Family Citizen jobs because we live here together. Washing the car, pulling weeds, or sweeping the porch are Paid Commission jobs on the Chore Board.'",
        avoid: "Paying for basic manners or canceling allowance randomly without warning."
      },
      {
        topic: "The Target Aisle Meltdown (Impulse Shield Live)",
        realTalk: "Never negotiate with a kid gripping a neon plastic dinosaur in aisle 7.",
        script: "'That dinosaur is awesome! Let's take a picture of it for your 3-Day Wait List. If you still want it on Saturday, you can bring your Spend Jar and grab it.'",
        avoid: "Caving just to escape the aisle (teaches that louder persistence unlocks cash)."
      }
    ],
    teens: [
      {
        topic: "The First Debit Card & Guardrails",
        realTalk: "It is 100x cheaper for a teen to bounce a $40 debit card at age 14 than to max out a $4,000 credit card at age 21.",
        script: "'This card is your training wheel for real life. We are putting your monthly clothing and hangout budget on it. If you blow it all on boba by week two, you pack lunch and chill at home until the 1st.'",
        avoid: "Quietly refilling their card every time it hits $0."
      },
      {
        topic: "The First Car Matching Deal (Parent Match Contract)",
        realTalk: "Teens take dramatically better care of a car they actually helped buy.",
        script: "'For every dollar you save from work or side hustles toward a reliable used car, we will match it dollar-for-dollar up to $3,000. You also cover gas and half of the teen insurance jump.'",
        avoid: "Co-signing a brand-new 72-month car loan for a 16-year-old."
      },
      {
        topic: "The 'Why Can't I Just Buy It With 4 Easy Payments?' Talk",
        realTalk: "Buy-Now-Pay-Later buttons sit on every sneaker and hoodie checkout page teens visit.",
        script: "'Those apps are mini credit traps wearing cool fonts. If you do not have the cash today, you are stealing from your future paycheck before you even earn it. Save first, buy in full.'",
        avoid: "Assuming they already know how APR or late fees work from school."
      }
    ]
  };

  const DINNER_PROMPTS = {
    kids: [
      "If you opened a lemonade or hot cocoa stand this Saturday, what would you name it and what would one cup cost?",
      "If someone gave you $20 today, how much would you put into Spend, Save, and Give?",
      "What is a toy you wanted two months ago that you totally forgot about now?",
      "Would you rather have $10 today or a magic jar that doubles your coins if you wait until next Sunday?",
      "What is one helpful job around the house you think is worth earning extra coins for?"
    ],
    teens: [
      "What is the sneakier money leak for people our age: monthly app subscriptions or daily food delivery?",
      "If you got a $500 bonus tomorrow, how would you split it between fun today, savings, and investing?",
      "Why do car dealers talk about monthly payments instead of the total price of the car?",
      "If you could launch a weekend side hustle for under $30 in supplies, what problem would you solve?",
      "What is one purchase you made this year that was 100% worth it, and one you would return in a heartbeat?"
    ]
  };

  function draw() {
    const cards = SCRIPTS[track];
    const prompts = DINNER_PROMPTS[track];
    const currentPrompt = prompts[promptIdx % prompts.length];

    body.innerHTML = `
      <p><strong>Gabe's After-Hours Note:</strong> Nobody hands parents a manual for raising money-smart kids. Pick an age lane below for funny, honest scripts you can use verbatim tomorrow morning.</p>

      <div class="playbook-tabs">
        <button class="btn ${track === "kids" ? "btn-primary" : "btn-ghost"}" data-track="kids">Kids Scripts (Ages 6 to 11)</button>
        <button class="btn ${track === "teens" ? "btn-primary" : "btn-ghost"}" data-track="teens">Teens Scripts (Ages 12 to 17)</button>
      </div>

      <div class="playbook-grid">
        ${cards
          .map(
            (c) => `
          <article class="playbook-card">
            <h3>${c.topic}</h3>
            <p class="small-note" style="margin-top:0;">${c.realTalk}</p>
            <div class="script-quote">
              <strong>Try saying this:</strong>
              <p style="margin:6px 0 0;">${c.script}</p>
            </div>
            <p class="small-note" style="margin:10px 0 0;"><strong>Skip this trap:</strong> ${c.avoid}</p>
          </article>
        `
          )
          .join("")}
      </div>

      <div class="hitlist-panel" style="margin-top:20px;">
        <span class="eyebrow dark">Tonight's Dinner-Table Prompt (${track === "kids" ? "Kids 6 to 11" : "Teens 12 to 17"})</span>
        <h3 style="margin:6px 0 12px;">"${currentPrompt}"</h3>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="btn btn-secondary" id="shuffle-prompt-btn">Deal Another Dinner Prompt</button>
          <button class="btn btn-primary" id="playbook-complete-btn">Mark Playbook Ready (+125 Coins)</button>
        </div>
        <div id="playbook-msg" class="small-note" style="font-weight:700; color:#24553a; margin-top:8px;"></div>
      </div>
    `;

    body.querySelectorAll("[data-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        track = btn.dataset.track;
        promptIdx = 0;
        draw();
      });
    });

    body.querySelector("#shuffle-prompt-btn").addEventListener("click", () => {
      promptIdx = (promptIdx + 1) % prompts.length;
      draw();
    });

    body.querySelector("#playbook-complete-btn").addEventListener("click", () => {
      if (!awarded) {
        awarded = true;
        onComplete("adult-money-playbook", 125, 100, "S");
      }
      body.querySelector("#playbook-msg").textContent = "Awesome! +125 Banana Coins added. Pick one prompt for dinner tonight.";
    });
  }

  draw();
}
