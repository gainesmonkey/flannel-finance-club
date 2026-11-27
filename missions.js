import { CREW } from "./characters.js";

function getCrew(id) {
  return CREW.find((c) => c.id === id);
}

function renderRewardBlock(crew, coinsEarned, summaryText) {
  return `
    <div class="mission-reward-box">
      <h3>Mission Complete. You earned the ${crew.badgeName}.</h3>
      <p>${summaryText}</p>
      <p><strong>Reward:</strong> +${coinsEarned} Banana Coins added to your Clubhouse Bank.</p>
      <div class="dinner-prompt-box">
        <strong>Parent Dinner-Table Prompt:</strong>
        <p style="margin: 6px 0 0;">${crew.dinnerPrompt}</p>
      </div>
    </div>
  `;
}

export function mountMission(container, missionId, onComplete, onBack) {
  const crew = getCrew(missionId);
  if (!crew) return;

  container.classList.remove("hidden");
  container.innerHTML = `
    <div class="stage-header">
      <div class="stage-host">
        <img src="${crew.image}" alt="${crew.name}" />
        <div>
          <span class="eyebrow dark">${crew.name} | ${crew.species}</span>
          <h2 style="margin: 0;">${crew.missionTitle}</h2>
        </div>
      </div>
      <button class="btn btn-ghost" id="stage-back-btn">Back to Missions</button>
    </div>
    <div id="mission-body"></div>
  `;

  container.querySelector("#stage-back-btn").addEventListener("click", onBack);
  const body = container.querySelector("#mission-body");

  if (missionId === "montey") renderMonteyMission(body, crew, onComplete);
  if (missionId === "mina") renderMinaMission(body, crew, onComplete);
  if (missionId === "ollie") renderOllieMission(body, crew, onComplete);
  if (missionId === "chico") renderChicoMission(body, crew, onComplete);
  if (missionId === "syd") renderSydMission(body, crew, onComplete);
  if (missionId === "gabe") renderGabeMission(body, crew, onComplete);
}

/* =========================================================
   MISSION 1: MONTEY — THE $9.99 SUBSCRIPTION TRAP
   ========================================================= */
function renderMonteyMission(body, crew, onComplete) {
  const items = [
    { id: 1, name: "PixelQuest VIP Pass", cost: 9.99, freq: "Monthly auto-renew", trap: true, note: "Last played 4 months ago." },
    { id: 2, name: "Local Public Library Card", cost: 0, freq: "Free", trap: false, note: "Free books, movies, and audiobooks." },
    { id: 3, name: "Mystery Sticker Box Club", cost: 12.99, freq: "Monthly auto-renew", trap: true, note: "Unopened boxes stacked in the closet." },
    { id: 4, name: "Soccer Cleats (One-Time)", cost: 42.0, freq: "One-time purchase", trap: false, note: "Needed for spring season." },
    { id: 5, name: "PhotoFilter Pro Free Trial", cost: 14.99, freq: "Monthly auto-renew", trap: true, note: "3-day free trial turned into a monthly bill." },
    { id: 6, name: "Extra Cloud Emoji Pack", cost: 4.99, freq: "Monthly auto-renew", trap: true, note: "Forgot this was even turned on." }
  ];

  const canceled = new Set();
  let wrongClicks = 0;
  let completed = false;

  function draw() {
    const traps = items.filter((i) => i.trap);
    const remainingMonthly = traps
      .filter((i) => !canceled.has(i.id))
      .reduce((sum, i) => sum + i.cost, 0);
    const rescued5Yr = traps
      .filter((i) => canceled.has(i.id))
      .reduce((sum, i) => sum + i.cost * 60, 0);
    const allTrapsFound = traps.every((i) => canceled.has(i.id));

    body.innerHTML = `
      <p><strong>Montey's Briefing:</strong> Inspect this kid's monthly card statement. Click <strong>Cancel Trap</strong> on the 4 sneaky recurring subscriptions draining their allowance. Leave the real needs and free items alone.</p>
      <div class="meter-bar-grid">
        <div class="stat-box">
          <span>Active Monthly Leak</span>
          <strong style="color: ${remainingMonthly > 0 ? "#b83227" : "#24553a"}">$${remainingMonthly.toFixed(2)}/mo</strong>
        </div>
        <div class="stat-box">
          <span>5-Year Money Rescued</span>
          <strong style="color: #24553a">$${rescued5Yr.toFixed(0)}</strong>
        </div>
        <div class="stat-box">
          <span>Traps Caught</span>
          <strong>${canceled.size} / ${traps.length}</strong>
        </div>
      </div>

      <div class="statement-list">
        ${items
          .map((item) => {
            const isCanceled = canceled.has(item.id);
            return `
              <div class="statement-row ${isCanceled ? "canceled" : ""}" data-row="${item.id}">
                <div>
                  <strong>${item.name}</strong>
                  <div class="small-note">${item.freq} | ${item.note}</div>
                </div>
                <div style="display:flex; align-items:center; gap:12px;">
                  <strong>$${item.cost.toFixed(2)}</strong>
                  ${
                    isCanceled
                      ? `<span class="mission-badge-tag done">Canceled</span>`
                      : `<button class="btn ${item.trap ? "btn-primary" : "btn-ghost"}" data-cancel="${item.id}" style="padding:8px 14px; font-size:0.84rem;">Cancel Trap</button>`
                  }
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
      <div id="montey-msg" class="small-note" style="font-weight:700;"></div>
      ${
        allTrapsFound
          ? renderRewardBlock(
              crew,
              150,
              `You stopped $42.96 per month in silent money leaks. Over 5 years, that single detective check just rescued $2,578.`
            )
          : ""
      }
    `;

    body.querySelectorAll("[data-cancel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.cancel);
        const item = items.find((i) => i.id === id);
        if (item.trap) {
          canceled.add(id);
          draw();
          if (traps.every((t) => canceled.has(t.id)) && !completed) {
            completed = true;
            onComplete("montey", 150);
          }
        } else {
          wrongClicks += 1;
          const row = body.querySelector(`[data-row="${id}"]`);
          row.classList.add("wrong");
          body.querySelector("#montey-msg").textContent =
            `Hold on. "${item.name}" is not a recurring subscription trap. Look for sneaky monthly auto-renews instead.`;
        }
      });
    });
  }

  draw();
}

/* =========================================================
   MISSION 2: MINA — THE 3-JAR ALLOWANCE CHALLENGE
   ========================================================= */
function renderMinaMission(body, crew, onComplete) {
  let spend = 20;
  let save = 20;
  let give = 10;
  let phase = "split";
  let scenarioIdx = 0;
  let score = 0;

  const scenarios = [
    {
      title: "Scenario 1: Flash Sale Hoodie ($25)",
      prompt: "A cool hoodie is on sale for $25 today, and your Spend Jar has $" + spend + ". What does Mina's 3-Jar rule say?",
      options: [
        { label: "Empty your Save and Give jars to buy it right now.", correct: false, feedback: "Raiding your Save and Give jars breaks your plan for an impulse buy." },
        { label: "Check your Spend Jar. Wait until next allowance or skip it if Spend cannot cover it.", correct: true, feedback: "Smart move. Keeping jar walls strong protects your big goals." }
      ]
    },
    {
      title: "Scenario 2: Animal Shelter Food Drive ($8)",
      prompt: "Your school is collecting donations for local shelter puppies. Which jar handles this smoothly?",
      options: [
        { label: "Use your Give Jar because you planned ahead to help others.", correct: true, feedback: "Exactly. Generosity feels great when it is already built into your budget." },
        { label: "Borrow $8 from a friend and figure it out next month.", correct: false, feedback: "No need to borrow when your Give Jar is built for moments like this." }
      ]
    },
    {
      title: "Scenario 3: Dream Bike Fund ($120 Goal)",
      prompt: "You want a $120 mountain bike by summer. How does the Save Jar make that happen?",
      options: [
        { label: "Add a steady slice of every allowance into Save so the goal grows every week.", correct: true, feedback: "Consistent saving turns big goals into guaranteed wins." },
        { label: "Wait and hope you find $120 in the couch cushions.", correct: false, feedback: "Hope is not a budget. Steady saving gets you rolling." }
      ]
    }
  ];

  function draw() {
    const total = spend + save + give;
    if (phase === "split") {
      body.innerHTML = `
        <p><strong>Mina's Briefing:</strong> You just earned <strong>$50</strong>. Split all $50 across your three glass jars: <strong>Spend</strong>, <strong>Save</strong>, and <strong>Give</strong>. Make sure every jar gets at least $5 and the total equals exactly $50.</p>
        <div class="meter-bar-grid">
          <div class="stat-box"><span>Spend Jar</span><strong>$${spend}</strong></div>
          <div class="stat-box"><span>Save Jar</span><strong>$${save}</strong></div>
          <div class="stat-box"><span>Give Jar</span><strong>$${give}</strong></div>
        </div>
        <div class="slider-grid">
          <div class="slider-card">
            <label><strong>Spend Jar: $${spend}</strong></label>
            <input type="range" id="jar-spend" min="0" max="50" step="5" value="${spend}" />
          </div>
          <div class="slider-card">
            <label><strong>Save Jar: $${save}</strong></label>
            <input type="range" id="jar-save" min="0" max="50" step="5" value="${save}" />
          </div>
          <div class="slider-card">
            <label><strong>Give Jar: $${give}</strong></label>
            <input type="range" id="jar-give" min="0" max="50" step="5" value="${give}" />
          </div>
        </div>
        <p><strong>Total Allocated:</strong> $${total} / $50 ${total === 50 && spend >= 5 && save >= 5 && give >= 5 ? "(Balanced and Ready)" : "(Adjust sliders so total equals $50 and every jar has at least $5)"}</p>
        <button class="btn btn-primary" id="lock-jars-btn" ${total === 50 && spend >= 5 && save >= 5 && give >= 5 ? "" : "disabled"}>Lock In My 3 Jars and Test Them</button>
      `;

      body.querySelector("#jar-spend").addEventListener("input", (e) => { spend = Number(e.target.value); draw(); });
      body.querySelector("#jar-save").addEventListener("input", (e) => { save = Number(e.target.value); draw(); });
      body.querySelector("#jar-give").addEventListener("input", (e) => { give = Number(e.target.value); draw(); });
      body.querySelector("#lock-jars-btn").addEventListener("click", () => {
        scenarios[0].prompt = `A cool hoodie is on sale for $25 today, and your Spend Jar has $${spend}. What does Mina's 3-Jar rule say?`;
        phase = "quiz";
        draw();
      });
      return;
    }

    if (phase === "quiz") {
      const sc = scenarios[scenarioIdx];
      body.innerHTML = `
        <div class="meter-bar-grid">
          <div class="stat-box"><span>Your Spend</span><strong>$${spend}</strong></div>
          <div class="stat-box"><span>Your Save</span><strong>$${save}</strong></div>
          <div class="stat-box"><span>Your Give</span><strong>$${give}</strong></div>
        </div>
        <h3>${sc.title}</h3>
        <p>${sc.prompt}</p>
        <div class="choice-grid">
          ${sc.options.map((opt, idx) => `<button class="choice-btn" data-opt="${idx}">${opt.label}</button>`).join("")}
        </div>
        <div id="mina-feedback" class="small-note" style="font-weight:700;"></div>
      `;

      body.querySelectorAll("[data-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const opt = sc.options[Number(btn.dataset.opt)];
          if (opt.correct) {
            score += 1;
            if (scenarioIdx + 1 < scenarios.length) {
              scenarioIdx += 1;
              draw();
            } else {
              phase = "done";
              onComplete("mina", 150);
              draw();
            }
          } else {
            body.querySelector("#mina-feedback").textContent = opt.feedback + " Try the smarter 3-Jar choice.";
          }
        });
      });
      return;
    }

    body.innerHTML = renderRewardBlock(
      crew,
      150,
      `You balanced your $50 across Spend ($${spend}), Save ($${save}), and Give ($${give}), and handled all three real-life temptations like a Budget Boss.`
    );
  }

  draw();
}

/* =========================================================
   MISSION 3: OLLIE — COMPOUND INTEREST TIME MACHINE
   ========================================================= */
function calcFutureValue(weekly, ratePct, startAge, endAge) {
  const years = Math.max(1, endAge - startAge);
  const r = ratePct / 100 / 52;
  const n = years * 52;
  const fv = weekly * ((Math.pow(1 + r, n) - 1) / r);
  const contributed = weekly * n;
  return { fv, contributed, growth: fv - contributed };
}

function renderOllieMission(body, crew, onComplete) {
  let weekly = 15;
  let startAge = 10;
  let rate = 8;
  let solved = false;

  function draw() {
    const early = calcFutureValue(weekly, rate, startAge, 60);
    const late = calcFutureValue(weekly, rate, 30, 60);
    const maxVal = Math.max(early.fv, late.fv, 1);

    const earlyPct = Math.round((early.fv / maxVal) * 100);
    const latePct = Math.round((late.fv / maxVal) * 100);

    body.innerHTML = `
      <p><strong>Ollie's Briefing:</strong> Move the sliders on the Compound Interest Time Machine to compare starting at age <strong>${startAge}</strong> versus waiting until age <strong>30</strong>, both ending at age 60.</p>
      <div class="slider-grid">
        <div class="slider-card">
          <label><strong>Weekly Savings: $${weekly}/week</strong></label>
          <input type="range" id="ollie-weekly" min="5" max="50" step="5" value="${weekly}" />
        </div>
        <div class="slider-card">
          <label><strong>Your Starting Age: Age ${startAge}</strong></label>
          <input type="range" id="ollie-age" min="8" max="25" step="1" value="${startAge}" />
        </div>
        <div class="slider-card">
          <label><strong>Annual Growth Rate: ${rate}%</strong></label>
          <input type="range" id="ollie-rate" min="4" max="10" step="1" value="${rate}" />
        </div>
      </div>

      <div class="chart-box">
        <h3 style="margin-bottom:14px;">At Age 60: Starting Early vs. Waiting Until Age 30</h3>
        <div style="margin-bottom:16px;">
          <div style="display:flex; justify-content:space-between; font-weight:700; margin-bottom:6px;">
            <span>Early Ollie (Starts at Age ${startAge})</span>
            <span style="color:#24553a;">$${Math.round(early.fv).toLocaleString()}</span>
          </div>
          <div style="height:26px; background:#f2e8d8; border-radius:10px; overflow:hidden;">
            <div style="width:${earlyPct}%; height:100%; background:linear-gradient(90deg, #24553a, #e5a93b);"></div>
          </div>
          <div class="small-note">Cash you put in: $${Math.round(early.contributed).toLocaleString()} | Free compound growth: $${Math.round(early.growth).toLocaleString()}</div>
        </div>

        <div>
          <div style="display:flex; justify-content:space-between; font-weight:700; margin-bottom:6px;">
            <span>Late Starter (Waits until Age 30)</span>
            <span style="color:#b83227;">$${Math.round(late.fv).toLocaleString()}</span>
          </div>
          <div style="height:26px; background:#f2e8d8; border-radius:10px; overflow:hidden;">
            <div style="width:${latePct}%; height:100%; background:#b83227;"></div>
          </div>
          <div class="small-note">Cash they put in: $${Math.round(late.contributed).toLocaleString()} | Free compound growth: $${Math.round(late.growth).toLocaleString()}</div>
        </div>
      </div>

      ${
        !solved
          ? `
            <div class="panel" style="margin-bottom:0;">
              <h3>Ollie's Time Machine Challenge</h3>
              <p>Based on what you just saw on the chart, what is the biggest superpower in compound growth?</p>
              <div class="choice-grid">
                <button class="choice-btn" data-ans="wrong">Waiting until you are 30 so you can guess a lucky stock.</button>
                <button class="choice-btn" data-ans="right">Starting early so your money has extra decades to earn money on its own money.</button>
              </div>
              <div id="ollie-msg" class="small-note" style="font-weight:700;"></div>
            </div>
          `
          : renderRewardBlock(
              crew,
              175,
              `At $${weekly}/week and ${rate}% growth, starting at age ${startAge} builds $${Math.round(early.fv).toLocaleString()} by age 60, compared to $${Math.round(late.fv).toLocaleString()} if you wait until age 30.`
            )
      }
    `;

    body.querySelector("#ollie-weekly").addEventListener("input", (e) => { weekly = Number(e.target.value); draw(); });
    body.querySelector("#ollie-age").addEventListener("input", (e) => { startAge = Number(e.target.value); draw(); });
    body.querySelector("#ollie-rate").addEventListener("input", (e) => { rate = Number(e.target.value); draw(); });

    body.querySelectorAll("[data-ans]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.ans === "right") {
          solved = true;
          onComplete("ollie", 175);
          draw();
        } else {
          body.querySelector("#ollie-msg").textContent = "Look at the two bars above. Even small amounts started early crush bigger amounts started late.";
        }
      });
    });
  }

  draw();
}

/* =========================================================
   MISSION 4: CHICO — FIRST $100 SIDE HUSTLE SIMULATOR
   ========================================================= */
function renderChicoMission(body, crew, onComplete) {
  const hustles = [
    { id: "dogs", name: "Neighborhood Dog Walking", startup: 10, unitCost: 1, sweetPrice: 15, desc: "Low startup cost (extra leashes and bags)." },
    { id: "cocoa", name: "Winter Hot Cocoa and Cookie Stand", startup: 25, unitCost: 2, sweetPrice: 5, desc: "Higher volume neighborhood foot traffic." },
    { id: "keychains", name: "Custom Paracord Keychains", startup: 20, unitCost: 3, sweetPrice: 10, desc: "Great gifts for classmates and neighbors." }
  ];

  let selected = null;
  let day = 1;
  let revenue = 0;
  let costs = 0;
  let log = [];
  let completed = false;

  function draw() {
    if (!selected) {
      body.innerHTML = `
        <p><strong>Chico's Briefing:</strong> Pick a kid-friendly side hustle and cross <strong>$100 in real net profit</strong> (Revenue minus Startup and Supply Costs) over 4 weekend days.</p>
        <div class="choice-grid">
          ${hustles
            .map(
              (h) => `
              <button class="choice-btn" data-hustle="${h.id}">
                <strong>${h.name}</strong>
                <div class="small-note" style="margin-top:6px;">${h.desc}</div>
                <div class="small-note" style="margin-top:6px;"><strong>Startup Supplies:</strong> $${h.startup} | <strong>Cost per Sale:</strong> $${h.unitCost}</div>
              </button>
            `
            )
            .join("")}
        </div>
      `;
      body.querySelectorAll("[data-hustle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selected = hustles.find((h) => h.id === btn.dataset.hustle);
          costs = selected.startup;
          log = [`Bought startup supplies for $${selected.startup}. Ready for Day 1.`];
          draw();
        });
      });
      return;
    }

    const profit = revenue - costs;
    const done = day > 4 || profit >= 100;

    if (done && profit >= 100 && !completed) {
      completed = true;
      onComplete("chico", 200);
    }

    body.innerHTML = `
      <div class="meter-bar-grid">
        <div class="stat-box"><span>Total Revenue</span><strong>$${revenue}</strong></div>
        <div class="stat-box"><span>Total Costs</span><strong>$${costs}</strong></div>
        <div class="stat-box"><span>Real Net Profit</span><strong style="color:${profit >= 100 ? "#24553a" : "#2a1d15"}">$${profit} / $100</strong></div>
      </div>

      ${
        !done
          ? `
            <h3>Day ${day} of 4: ${selected.name}</h3>
            <p>Choose your pricing strategy for today:</p>
            <div class="choice-grid">
              <button class="choice-btn" data-tier="low">
                <strong>Too Cheap ($${Math.max(selected.unitCost + 1, Math.round(selected.sweetPrice * 0.5))})</strong>
                <div class="small-note">Lots of buyers, very thin profit per sale.</div>
              </button>
              <button class="choice-btn" data-tier="fair">
                <strong>Smart Fair Price ($${selected.sweetPrice})</strong>
                <div class="small-note">Great value for neighbors plus healthy profit.</div>
              </button>
              <button class="choice-btn" data-tier="high">
                <strong>Way Overpriced ($${selected.sweetPrice * 3})</strong>
                <div class="small-note">Most neighbors walk right past.</div>
              </button>
            </div>
          `
          : profit >= 100
          ? renderRewardBlock(
              crew,
              200,
              `Your ${selected.name} earned $${revenue} in revenue minus $${costs} in costs for $${profit} in real net profit.`
            )
          : `
            <div class="panel" style="margin-bottom:0;">
              <h3>Close Call. You finished at $${profit} profit.</h3>
              <p>Remember Chico's rule: pricing fair beats pricing way too cheap or way too high.</p>
              <button class="btn btn-primary" id="retry-hustle-btn">Run Another 4-Day Hustle</button>
            </div>
          `
      }

      <div class="chart-box" style="margin-top:18px;">
        <strong>Business Ledger</strong>
        <ul style="margin:8px 0 0; padding-left:18px;">
          ${log.map((l) => `<li>${l}</li>`).join("")}
        </ul>
      </div>
    `;

    body.querySelectorAll("[data-tier]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tier = btn.dataset.tier;
        let price = selected.sweetPrice;
        let sales = 4;
        if (selected.id === "cocoa") sales = 12;
        if (selected.id === "keychains") sales = 6;

        if (tier === "low") {
          price = Math.max(selected.unitCost + 1, Math.round(selected.sweetPrice * 0.5));
          sales = Math.round(sales * 1.4);
        } else if (tier === "high") {
          price = selected.sweetPrice * 3;
          sales = 1;
        }

        const dayRev = sales * price;
        const dayCost = sales * selected.unitCost;
        revenue += dayRev;
        costs += dayCost;
        log.push(`Day ${day}: Sold ${sales} at $${price} each -> +$${dayRev} revenue, -$${dayCost} supplies (Net +$${dayRev - dayCost}).`);
        day += 1;
        draw();
      });
    });

    const retry = body.querySelector("#retry-hustle-btn");
    if (retry) {
      retry.addEventListener("click", () => {
        selected = null;
        day = 1;
        revenue = 0;
        costs = 0;
        log = [];
        draw();
      });
    }
  }

  draw();
}

/* =========================================================
   MISSION 5: SYD — CREDIT CARD VS. CASH SHOWDOWN
   ========================================================= */
function renderSydMission(body, crew, onComplete) {
  let price = 100;
  let apr = 25;
  let step = 0;
  let done = false;

  const questions = [
    {
      q: "You want $100 sneakers. Paying cash costs $100. Making tiny minimum payments at 25% APR turns them into about $168. Who gets the extra $68?",
      opts: [
        { text: "The credit card bank as interest.", ok: true },
        { text: "You get it back as a bonus prize.", ok: false }
      ]
    },
    {
      q: "A store offers '4 Easy Buy-Now-Pay-Later Payments' with a $10 late fee if you miss a date. What is Syd's golden rule?",
      opts: [
        { text: "Only buy it if you already have the full cash saved first.", ok: true },
        { text: "Split every snack and video game into 4 payments.", ok: false }
      ]
    },
    {
      q: "When you are older and use a credit card, how do you pay $0 in interest?",
      opts: [
        { text: "Pay the full statement balance on time every single month.", ok: true },
        { text: "Only pay the smallest minimum amount shown on the bill.", ok: false }
      ]
    }
  ];

  function draw() {
    const minPaymentTotal = Math.round(price * (1 + (apr / 100) * 2.72));
    const interestPaid = minPaymentTotal - price;

    body.innerHTML = `
      <p><strong>Syd's Briefing:</strong> Slide the item price below to watch how minimum credit card payments at <strong>${apr}% APR</strong> quietly inflate the real price.</p>
      <div class="slider-card" style="margin-bottom:16px;">
        <label><strong>Sneakers or Gear Price: $${price}</strong></label>
        <input type="range" id="syd-price" min="60" max="400" step="20" value="${price}" />
      </div>
      <div class="meter-bar-grid">
        <div class="stat-box"><span>Paying Cash Today</span><strong style="color:#24553a;">$${price}</strong></div>
        <div class="stat-box"><span>Minimum Payments (${apr}% APR)</span><strong style="color:#b83227;">$${minPaymentTotal}</strong></div>
        <div class="stat-box"><span>Extra Interest Given Away</span><strong style="color:#b83227;">+$${interestPaid}</strong></div>
      </div>

      ${
        !done
          ? `
            <div class="panel" style="margin-bottom:0;">
              <span class="eyebrow dark">Dodge the Trap ${step + 1} of ${questions.length}</span>
              <h3>${questions[step].q}</h3>
              <div class="choice-grid">
                ${questions[step].opts.map((o, i) => `<button class="choice-btn" data-syd="${i}">${o.text}</button>`).join("")}
              </div>
              <div id="syd-msg" class="small-note" style="font-weight:700;"></div>
            </div>
          `
          : renderRewardBlock(
              crew,
              175,
              `You dodged every high-interest trap and unlocked Syd's APR Shield. Cash and paying in full keep your money in your own pocket.`
            )
      }
    `;

    body.querySelector("#syd-price").addEventListener("input", (e) => {
      price = Number(e.target.value);
      draw();
    });

    body.querySelectorAll("[data-syd]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const opt = questions[step].opts[Number(btn.dataset.syd)];
        if (opt.ok) {
          if (step + 1 < questions.length) {
            step += 1;
            draw();
          } else {
            done = true;
            onComplete("syd", 175);
            draw();
          }
        } else {
          body.querySelector("#syd-msg").textContent = "Watch out. That choice hands extra money to the lender. Try the debt-dodging move.";
        }
      });
    });
  }

  draw();
}

/* =========================================================
   MISSION 6: GABE — PAYCHECK & TAX DECODER
   ========================================================= */
function renderGabeMission(body, crew, onComplete) {
  let wage = 15;
  let hours = 10;
  let solved = false;

  function draw() {
    const gross = wage * hours;
    const fedTax = +(gross * 0.1).toFixed(2);
    const socialSec = +(gross * 0.062).toFixed(2);
    const medicare = +(gross * 0.0145).toFixed(2);
    const net = +(gross - fedTax - socialSec - medicare).toFixed(2);

    body.innerHTML = `
      <p><strong>Gabe's Briefing:</strong> Slide the hourly wage and weekly hours to inspect a real first-job pay stub. See the difference between <strong>Gross Pay</strong> (before taxes) and <strong>Net Take-Home Pay</strong> (what lands in your bank).</p>
      <div class="slider-grid" style="grid-template-columns: 1fr 1fr;">
        <div class="slider-card">
          <label><strong>Hourly Wage: $${wage}/hour</strong></label>
          <input type="range" id="gabe-wage" min="10" max="25" step="1" value="${wage}" />
        </div>
        <div class="slider-card">
          <label><strong>Hours Worked: ${hours} hours/week</strong></label>
          <input type="range" id="gabe-hours" min="5" max="20" step="1" value="${hours}" />
        </div>
      </div>

      <div class="chart-box">
        <h3>Weekly Pay Stub Breakdown</h3>
        <div class="statement-list">
          <div class="statement-row"><div><strong>Gross Pay</strong><div class="small-note">${hours} hrs x $${wage}/hr before deductions</div></div><strong>$${gross.toFixed(2)}</strong></div>
          <div class="statement-row"><div><strong>Federal Income Tax (~10%)</strong><div class="small-note">Helps fund national parks, highways, schools, and public services.</div></div><strong style="color:#b83227;">-$${fedTax.toFixed(2)}</strong></div>
          <div class="statement-row"><div><strong>Social Security (6.2%)</strong><div class="small-note">Supports retired workers and families across the country.</div></div><strong style="color:#b83227;">-$${socialSec.toFixed(2)}</strong></div>
          <div class="statement-row"><div><strong>Medicare (1.45%)</strong><div class="small-note">Helps cover healthcare for seniors age 65 and older.</div></div><strong style="color:#b83227;">-$${medicare.toFixed(2)}</strong></div>
          <div class="statement-row canceled"><div><strong>Net Take-Home Pay</strong><div class="small-note">The real cash you can split into your Spend, Save, and Give jars.</div></div><strong style="color:#24553a; font-size:1.25rem;">$${net.toFixed(2)}</strong></div>
        </div>
      </div>

      ${
        !solved
          ? `
            <div class="panel" style="margin-bottom:0;">
              <h3>Gabe's Family CFO Check</h3>
              <p>If you plan to budget your weekly paycheck, which number should you base your budget on?</p>
              <div class="choice-grid">
                <button class="choice-btn" data-gabe="right">Net Take-Home Pay ($${net.toFixed(2)}), because taxes come out before the cash reaches you.</button>
                <button class="choice-btn" data-gabe="wrong">Gross Pay ($${gross.toFixed(2)}), and just ignore taxes.</button>
              </div>
              <div id="gabe-msg" class="small-note" style="font-weight:700;"></div>
            </div>
          `
          : renderRewardBlock(
              crew,
              200,
              `You decoded Gross Pay vs. Net Take-Home Pay like a true Family CFO. You will never be surprised by your first real paycheck.`
            )
      }
    `;

    body.querySelector("#gabe-wage").addEventListener("input", (e) => { wage = Number(e.target.value); draw(); });
    body.querySelector("#gabe-hours").addEventListener("input", (e) => { hours = Number(e.target.value); draw(); });

    body.querySelectorAll("[data-gabe]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.gabe === "right") {
          solved = true;
          onComplete("gabe", 200);
          draw();
        } else {
          body.querySelector("#gabe-msg").textContent = "Always budget from Net Take-Home Pay so you never overspend money that already went to taxes.";
        }
      });
    });
  }

  draw();
}
