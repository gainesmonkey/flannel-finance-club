import { CREW } from "./characters.js";

function getCrew(id) {
  return CREW.find((c) => c.id === id);
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom(arr, count) {
  return shuffle(arr).slice(0, count);
}

function getRank(pct) {
  if (pct >= 90) return "S";
  if (pct >= 72) return "A";
  return "B";
}

function renderArcadeReward({ crew, portal, coinsEarned, score, bestScore, rank, summaryText, replayLabel }) {
  const portalData = crew.portals[portal] || crew.portals.teens;
  const rankNote =
    rank === "S"
      ? "Flannel Legend Performance"
      : rank === "A"
      ? "Sharp Clubhouse Pro"
      : "Solid Mission Clear";
  return `
    <div class="mission-reward-box">
      <div class="reward-top">
        <div>
          <span class="mission-badge-tag done">Mission Complete</span>
          <h3 style="margin:6px 0 4px;">You earned the ${portalData.badgeName}!</h3>
          <p style="margin:0;">${summaryText}</p>
        </div>
        <div class="rank-medal rank-${rank.toLowerCase()}" title="${rankNote}">
          <span class="rank-label">RANK</span>
          <strong>${rank}</strong>
        </div>
      </div>
      <div class="reward-metrics">
        <span><strong>Run Score:</strong> ${score}</span>
        <span><strong>Best Score:</strong> ${Math.max(score, bestScore || 0)}</span>
        <span><strong>Banana Coins:</strong> +${coinsEarned}</span>
      </div>
      <div style="margin-top:12px; display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn btn-primary" id="mission-replay-btn">${replayLabel || "Play New Round (Randomized)"}</button>
      </div>
      <div class="dinner-prompt-box">
        <strong>Parent Dinner-Table Prompt:</strong>
        <p style="margin: 6px 0 0;">${portalData.dinnerPrompt}</p>
      </div>
    </div>
  `;
}

export function mountMission(container, missionId, portal, { bestScore = 0, onComplete, onBack }) {
  const crew = getCrew(missionId);
  if (!crew) return () => {};

  const portalData = crew.portals[portal] || crew.portals.teens;
  const timers = [];
  const registerTimer = (id) => {
    timers.push(id);
    return id;
  };
  const clearAllTimers = () => {
    while (timers.length) clearInterval(timers.pop());
  };

  container.classList.remove("hidden");
  container.innerHTML = `
    <div class="stage-header">
      <div class="stage-host">
        <img src="${crew.image}" alt="${crew.name}" />
        <div>
          <span class="eyebrow dark">${portal === "kids" ? "Kids Clubhouse (Ages 6 to 11)" : "Teens Lounge (Ages 12 to 17)"} | ${crew.name}</span>
          <h2 style="margin: 0;">${portalData.missionTitle}</h2>
        </div>
      </div>
      <button class="btn btn-ghost" id="stage-back-btn">Back to Missions</button>
    </div>
    <div id="mission-body"></div>
  `;

  container.querySelector("#stage-back-btn").addEventListener("click", () => {
    clearAllTimers();
    onBack();
  });

  const body = container.querySelector("#mission-body");
  const ctx = {
    body,
    crew,
    portal,
    bestScore,
    registerTimer,
    clearAllTimers,
    onComplete
  };

  if (portal === "kids") {
    if (missionId === "montey") runKidsMontey(ctx);
    if (missionId === "mina") runKidsMina(ctx);
    if (missionId === "ollie") runKidsOllie(ctx);
    if (missionId === "chico") runKidsChico(ctx);
    if (missionId === "syd") runKidsSyd(ctx);
    if (missionId === "gabe") runKidsGabe(ctx);
  } else {
    if (missionId === "montey") runTeensMontey(ctx);
    if (missionId === "mina") runTeensMina(ctx);
    if (missionId === "ollie") runTeensOllie(ctx);
    if (missionId === "chico") runTeensChico(ctx);
    if (missionId === "syd") runTeensSyd(ctx);
    if (missionId === "gabe") runTeensGabe(ctx);
  }

  return clearAllTimers;
}

/* =====================================================================
   KIDS MISSION 1 (FREE): MONTEY'S SNEAKY COIN PATROL (3 RAPID ROUNDS)
   ===================================================================== */
function runKidsMontey({ body, crew, portal, bestScore, onComplete }) {
  const TRAP_POOL = [
    { name: "Auto-Renew Gem Box", cost: 8, note: "Takes $8 every single month automatically!", trap: true },
    { name: "Mystery Slime Club", cost: 12, note: "Ships slime every month even when your shelf is full.", trap: true },
    { name: "Pay-to-Skip Button Pass", cost: 6, note: "Charges $6 every week just to skip game waiting.", trap: true },
    { name: "Golden Pet Hat VIP", cost: 9, note: "3-day free trial that turns into a $9 monthly bill.", trap: true },
    { name: "Weekly Sticker Surprise", cost: 7, note: "Auto-renews every Friday from your coin jar.", trap: true },
    { name: "Mega Confetti Emoji Pack", cost: 5, note: "Sneaky $5/month add-on you forgot was on.", trap: true },
    { name: "Turbo Unicorn Skin Club", cost: 10, note: "Bills $10 every month for digital hats.", trap: true },
    { name: "Endless Loot Chest Trial", cost: 11, note: "Free for 2 days, then $11 every month forever.", trap: true },
    { name: "Super Sparkle Filter App", cost: 8, note: "Quietly charges $8 every month in the background.", trap: true }
  ];

  const SAFE_POOL = [
    { name: "Public Library Card", cost: 0, note: "Free books, comics, and movies forever.", trap: false },
    { name: "Backyard Soccer Ball", cost: 14, note: "Paid ONCE. Zero monthly bills!", trap: false },
    { name: "Piggy Bank Savings Deposit", cost: 10, note: "Money you kept safe for your big goal.", trap: false },
    { name: "Bike Helmet (One-Time)", cost: 22, note: "Important safety gear bought once.", trap: false },
    { name: "Art Sketchbook & Crayons", cost: 9, note: "One-time purchase for drawing all year.", trap: false },
    { name: "Homemade Family Pizza Night", cost: 0, note: "Free fun right in your kitchen!", trap: false }
  ];

  let round = 1;
  let score = 0;
  let combo = 0;
  let maxCombo = 0;
  let rescuedCoins = 0;
  let wrongHits = 0;
  let totalTrapsCaught = 0;
  let currentItems = [];
  let caughtIds = new Set();
  let message = "Spot the sneaky auto-renew traps! Tap ZAP TRAP on the sneaky ones and leave the safe stuff alone.";
  let finished = false;
  let localBest = bestScore;

  function buildRound() {
    const traps = pickRandom(TRAP_POOL, 3).map((t, idx) => ({ ...t, id: `r${round}-t${idx}` }));
    const safes = pickRandom(SAFE_POOL, 2).map((s, idx) => ({ ...s, id: `r${round}-s${idx}` }));
    currentItems = shuffle([...traps, ...safes]);
    caughtIds = new Set();
  }

  function startNewGame() {
    round = 1;
    score = 0;
    combo = 0;
    maxCombo = 0;
    rescuedCoins = 0;
    wrongHits = 0;
    totalTrapsCaught = 0;
    finished = false;
    message = "Fresh patrol! Zap the 3 sneaky monthly traps in each wave to fill your Coin Jar.";
    buildRound();
    draw();
  }

  function draw() {
    const jarPct = Math.min(100, Math.round((totalTrapsCaught / 9) * 100));
    const mult = Math.min(4, 1 + Math.floor(combo / 2));

    if (finished) {
      const accuracy = Math.max(0, Math.round((9 / (9 + wrongHits)) * 100));
      const rank = getRank(accuracy);
      const coinsEarned = rank === "S" ? 160 : rank === "A" ? 130 : 100;
      localBest = Math.max(localBest, score);
      body.innerHTML = renderArcadeReward({
        crew,
        portal,
        coinsEarned,
        score,
        bestScore: localBest,
        rank,
        summaryText: `You zapped all 9 sneaky coin traps across 3 rapid rounds, protected $${rescuedCoins}/month ($${rescuedCoins * 12}/year!), and hit a ${maxCombo}x streak!`,
        replayLabel: "Play New Round (Randomized)"
      });
      body.querySelector("#mission-replay-btn").addEventListener("click", startNewGame);
      return;
    }

    body.innerHTML = `
      <p><strong>Montey's Patrol Orders (Wave ${round} of 3):</strong> ${message}</p>
      <div class="meter-bar-grid meter-4">
        <div class="stat-box"><span>Wave</span><strong>${round} / 3</strong></div>
        <div class="stat-box"><span>Combo</span><strong style="color:#c65d28;">${mult}x (${combo} streak)</strong></div>
        <div class="stat-box"><span>Coins Protected</span><strong style="color:#24553a;">$${rescuedCoins}/mo</strong></div>
        <div class="stat-box"><span>Patrol Score</span><strong>${score}</strong></div>
      </div>

      <div class="coin-jar-wrap">
        <div style="display:flex; justify-content:space-between; font-weight:700; font-size:0.86rem; margin-bottom:6px;">
          <span>Coin Jar Rescue Meter</span>
          <span>${totalTrapsCaught} / 9 Traps Zapped</span>
        </div>
        <div class="bar-track"><div class="bar-fill gold" style="width:${jarPct}%"></div></div>
      </div>

      <div class="statement-list">
        ${currentItems
          .map((item) => {
            const zapped = caughtIds.has(item.id);
            return `
            <div class="statement-row ${zapped ? "canceled" : ""}" data-row="${item.id}">
              <div>
                <strong>${item.name}</strong>
                <div class="small-note">${item.note}</div>
              </div>
              <div style="display:flex; align-items:center; gap:10px;">
                <strong>${item.cost === 0 ? "FREE" : `$${item.cost}`}</strong>
                ${
                  zapped
                    ? `<span class="mission-badge-tag done">Zapped!</span>`
                    : `<button class="btn btn-primary" data-zap="${item.id}" style="padding:8px 14px; font-size:0.84rem;">Zap Trap</button>`
                }
              </div>
            </div>
          `;
          })
          .join("")}
      </div>
    `;

    body.querySelectorAll("[data-zap]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = currentItems.find((i) => i.id === btn.dataset.zap);
        if (!item) return;
        if (item.trap) {
          caughtIds.add(item.id);
          combo += 1;
          maxCombo = Math.max(maxCombo, combo);
          const m = Math.min(4, 1 + Math.floor(combo / 2));
          score += 50 * m;
          rescuedCoins += item.cost;
          totalTrapsCaught += 1;
          message = `Boom! Zapped "${item.name}" (+${50 * m} pts, ${m}x combo)!`;

          const waveDone = currentItems.filter((i) => i.trap).every((i) => caughtIds.has(i.id));
          if (waveDone) {
            if (round < 3) {
              round += 1;
              message = `Wave cleared! Here comes Wave ${round} with brand-new sneaky traps!`;
              buildRound();
            } else {
              finished = true;
              const accuracy = Math.max(0, Math.round((9 / (9 + wrongHits)) * 100));
              const rank = getRank(accuracy);
              const coinsEarned = rank === "S" ? 160 : rank === "A" ? 130 : 100;
              onComplete("montey", coinsEarned, score, rank);
            }
          }
          draw();
        } else {
          combo = 0;
          wrongHits += 1;
          score = Math.max(0, score - 25);
          const row = body.querySelector(`[data-row="${item.id}"]`);
          if (row) row.classList.add("wrong");
          message = `Oops! "${item.name}" is safe and NOT a sneaky monthly trap. Keep hunting for auto-renews!`;
          draw();
        }
      });
    });
  }

  startNewGame();
}

/* =====================================================================
   KIDS MISSION 2: MINA'S 3-JAR TOY & TREAT QUEST
   ===================================================================== */
function runKidsMina({ body, crew, portal, bestScore, onComplete }) {
  const SCENARIO_POOL = [
    {
      title: "Ice Cream Truck Ringing Outside! ($5)",
      prompt: "You hear the ice cream truck! Which jar handles a fun small treat?",
      opts: [
        { label: "Use the Spend Jar because treats belong in Spend!", ok: true },
        { label: "Empty your Save Jar meant for your big bike.", ok: false }
      ]
    },
    {
      title: "Puppy Shelter Treat Drive ($6)",
      prompt: "Your classroom is buying dog biscuits for local shelter puppies. Which jar jumps in?",
      opts: [
        { label: "Use your Give Jar because you planned ahead to help!", ok: true },
        { label: "Skip helping even though you have Give coins waiting.", ok: false }
      ]
    },
    {
      title: "Dream Space Lego Set ($40 Goal)",
      prompt: "You want a $40 Space Rocket set next month. How do you reach it fast?",
      opts: [
        { label: "Keep stacking coins in your Save Jar every week until it hits $40!", ok: true },
        { label: "Spend every coin on tiny candy every day and hope for luck.", ok: false }
      ]
    },
    {
      title: "Friend's Birthday Card & Stickers ($4)",
      prompt: "You want to make a super cool gift for your best friend's birthday. Best jar?",
      opts: [
        { label: "Your Give Jar! Generosity feels awesome when planned.", ok: true },
        { label: "Borrow money from your sibling and forget to pay back.", ok: false }
      ]
    }
  ];

  let spend = 10;
  let save = 15;
  let give = 5;
  let phase = "fill";
  let rounds = [];
  let idx = 0;
  let mistakes = 0;
  let feedback = "";

  function reset() {
    spend = 10;
    save = 15;
    give = 5;
    phase = "fill";
    rounds = pickRandom(SCENARIO_POOL, 3);
    idx = 0;
    mistakes = 0;
    feedback = "";
    draw();
  }

  function draw() {
    const total = spend + save + give;
    const valid = total === 30 && spend >= 5 && save >= 5 && give >= 5;

    if (phase === "fill") {
      body.innerHTML = `
        <p><strong>Mina's Quest:</strong> You just earned <strong>$30</strong> in birthday and chore coins! Fill all three colorful glass jars so they add up to <strong>$30</strong> and every jar gets at least $5.</p>
        <div class="jars-visual-grid">
          <div class="jar-card">
            <div class="jar-glass"><div class="jar-fill jar-spend" style="height:${Math.min(100, (spend / 30) * 100)}%"></div></div>
            <strong>Spend Jar: $${spend}</strong>
            <span class="small-note">Ice Cream & Fun Treats</span>
            <input type="range" id="k-spend" min="0" max="30" step="5" value="${spend}" />
          </div>
          <div class="jar-card">
            <div class="jar-glass"><div class="jar-fill jar-save" style="height:${Math.min(100, (save / 30) * 100)}%"></div></div>
            <strong>Save Jar: $${save}</strong>
            <span class="small-note">Dream Toy Goal</span>
            <input type="range" id="k-save" min="0" max="30" step="5" value="${save}" />
          </div>
          <div class="jar-card">
            <div class="jar-glass"><div class="jar-fill jar-give" style="height:${Math.min(100, (give / 30) * 100)}%"></div></div>
            <strong>Give Jar: $${give}</strong>
            <span class="small-note">Helping Puppies & Friends</span>
            <input type="range" id="k-give" min="0" max="30" step="5" value="${give}" />
          </div>
        </div>
        <p><strong>Coins Placed:</strong> $${total} / $30 ${valid ? "(Balanced & Ready!)" : "(Adjust sliders so all 3 jars total $30 and each has $5+)"}</p>
        <button class="btn btn-primary" id="k-lock-jars" ${valid ? "" : "disabled"}>Lock In My 3 Jars!</button>
      `;
      body.querySelector("#k-spend").addEventListener("input", (e) => { spend = Number(e.target.value); draw(); });
      body.querySelector("#k-save").addEventListener("input", (e) => { save = Number(e.target.value); draw(); });
      body.querySelector("#k-give").addEventListener("input", (e) => { give = Number(e.target.value); draw(); });
      body.querySelector("#k-lock-jars").addEventListener("click", () => { phase = "quiz"; draw(); });
      return;
    }

    if (phase === "quiz") {
      const q = rounds[idx];
      body.innerHTML = `
        <div class="meter-bar-grid">
          <div class="stat-box"><span>Spend Jar</span><strong>$${spend}</strong></div>
          <div class="stat-box"><span>Save Jar</span><strong>$${save}</strong></div>
          <div class="stat-box"><span>Give Jar</span><strong>$${give}</strong></div>
        </div>
        <span class="eyebrow dark">Quest Choice ${idx + 1} of ${rounds.length}</span>
        <h3>${q.title}</h3>
        <p>${q.prompt}</p>
        <div class="choice-grid">
          ${q.opts.map((o, i) => `<button class="choice-btn" data-opt="${i}">${o.label}</button>`).join("")}
        </div>
        <div class="small-note" style="font-weight:700; color:#b83227;">${feedback}</div>
      `;
      body.querySelectorAll("[data-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const opt = q.opts[Number(btn.dataset.opt)];
          if (opt.ok) {
            feedback = "";
            if (idx + 1 < rounds.length) {
              idx += 1;
              draw();
            } else {
              phase = "done";
              const score = Math.max(120, 300 - mistakes * 40);
              const rank = getRank(Math.round((3 / (3 + mistakes)) * 100));
              onComplete("mina", 150, score, rank);
              draw();
            }
          } else {
            mistakes += 1;
            feedback = "Hmm! Protecting each jar's special job works way better. Try the other move!";
            draw();
          }
        });
      });
      return;
    }

    const score = Math.max(120, 300 - mistakes * 40);
    const rank = getRank(Math.round((3 / (3 + mistakes)) * 100));
    body.innerHTML = renderArcadeReward({
      crew,
      portal,
      coinsEarned: 150,
      score,
      bestScore,
      rank,
      summaryText: `You split $30 cleanly into Spend ($${spend}), Save ($${save}), and Give ($${give}), and crushed all 3 Quest decisions!`,
      replayLabel: "Play New 3-Jar Quest"
    });
    body.querySelector("#mission-replay-btn").addEventListener("click", reset);
  }

  reset();
}

/* =====================================================================
   KIDS MISSION 3: OLLIE'S MAGIC BANANA GROVE (ZERO JARGON COMPOUNDING)
   ===================================================================== */
function runKidsOllie({ body, crew, portal, bestScore, onComplete }) {
  let seeds = 2;
  let seasons = 4;
  let solved = false;
  let mistakes = 0;

  function growTrees(startSeeds, years) {
    // Each year every tree drops 1 new baby tree (doubles each year for pure visual compounding!)
    return startSeeds * Math.pow(2, years);
  }

  function reset() {
    seeds = 2;
    seasons = 4;
    solved = false;
    mistakes = 0;
    draw();
  }

  function draw() {
    const earlyTrees = growTrees(seeds, seasons);
    const lateTrees = growTrees(seeds * 2, Math.max(1, seasons - 2));
    const earlyIcons = "&#127796;".repeat(Math.min(earlyTrees, 28)) + (earlyTrees > 28 ? ` +${earlyTrees - 28} more!` : "");
    const lateIcons = "&#127796;".repeat(Math.min(lateTrees, 28));

    if (solved) {
      const score = Math.max(150, 320 - mistakes * 50);
      const rank = getRank(mistakes === 0 ? 100 : 80);
      body.innerHTML = renderArcadeReward({
        crew,
        portal,
        coinsEarned: 160,
        score,
        bestScore,
        rank,
        summaryText: `Your ${seeds} early banana seeds grew into a giant grove of ${earlyTrees} trees in ${seasons} summers, beating someone who planted double the seeds later!`,
        replayLabel: "Grow Another Magic Grove"
      });
      body.querySelector("#mission-replay-btn").addEventListener("click", reset);
      return;
    }

    body.innerHTML = `
      <p><strong>Ollie's Grove Secret:</strong> Every summer, each banana tree drops a seed that grows a brand-new tree! Slide how many seeds you plant early and watch your grove explode compared to waiting.</p>
      <div class="slider-grid" style="grid-template-columns:1fr 1fr;">
        <div class="slider-card">
          <label><strong>Seeds Planted Today: ${seeds} seeds</strong></label>
          <input type="range" id="ko-seeds" min="1" max="4" step="1" value="${seeds}" />
        </div>
        <div class="slider-card">
          <label><strong>Summers You Let Them Grow: ${seasons} summers</strong></label>
          <input type="range" id="ko-seasons" min="2" max="5" step="1" value="${seasons}" />
        </div>
      </div>

      <div class="adult-two-col">
        <div class="chart-box" style="margin:0; border:2px solid #24553a;">
          <span class="mission-badge-tag done">Your Early Grove</span>
          <h3 style="margin:8px 0 4px;">${earlyTrees} Banana Trees!</h3>
          <div class="grove-icons">${earlyIcons}</div>
          <p class="small-note">Planted only ${seeds} seeds right away and let ${seasons} summers multiply them.</p>
        </div>
        <div class="chart-box" style="margin:0;">
          <span class="mission-badge-tag">Late Starter Grove</span>
          <h3 style="margin:8px 0 4px;">${lateTrees} Banana Trees</h3>
          <div class="grove-icons">${lateIcons}</div>
          <p class="small-note">Waited 2 summers, even though they planted ${seeds * 2} seeds (double yours!).</p>
        </div>
      </div>

      <div class="panel" style="margin-top:18px; margin-bottom:0;">
        <h3>Ollie's Grove Puzzle</h3>
        <p>Why did your smaller number of early seeds grow way MORE trees than waiting and planting double?</p>
        <div class="choice-grid">
          <button class="choice-btn" data-ans="right">Because starting early gives every tree extra summers to grow baby trees of its own!</button>
          <button class="choice-btn" data-ans="wrong">Because waiting until the very last minute is always faster.</button>
        </div>
        <div id="ko-msg" class="small-note" style="font-weight:700; color:#b83227;"></div>
      </div>
    `;

    body.querySelector("#ko-seeds").addEventListener("input", (e) => { seeds = Number(e.target.value); draw(); });
    body.querySelector("#ko-seasons").addEventListener("input", (e) => { seasons = Number(e.target.value); draw(); });
    body.querySelectorAll("[data-ans]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.ans === "right") {
          solved = true;
          const score = Math.max(150, 320 - mistakes * 50);
          const rank = getRank(mistakes === 0 ? 100 : 80);
          onComplete("ollie", 160, score, rank);
          draw();
        } else {
          mistakes += 1;
          body.querySelector("#ko-msg").textContent = "Look at the trees above! Extra summers let trees grow baby trees, which grow even MORE trees!";
        }
      });
    });
  }

  reset();
}

/* =====================================================================
   KIDS MISSION 4: CHICO'S LEMONADE & COCOA STAND
   ===================================================================== */
function runKidsChico({ body, crew, portal, bestScore, onComplete }) {
  const WEATHER_POOL = [
    { label: "Bright Sunny Day", mult: 1.4, tip: "Everyone is thirsty at the park!" },
    { label: "Neighborhood Soccer Game", mult: 1.6, tip: "Huge crowd walking past your table!" },
    { label: "Breezy Cloudy Afternoon", mult: 1.0, tip: "Steady neighbors stopping by." },
    { label: "Light Drizzle", mult: 0.7, tip: "Fewer walkers today, so fair pricing matters!" }
  ];

  let stand = null;
  let day = 1;
  let coinsIn = 0;
  let suppliesOut = 0;
  let todayWeather = WEATHER_POOL[0];
  let log = [];

  function reset() {
    stand = null;
    day = 1;
    coinsIn = 0;
    suppliesOut = 0;
    todayWeather = pickRandom(WEATHER_POOL, 1)[0];
    log = [];
    draw();
  }

  function draw() {
    if (!stand) {
      body.innerHTML = `
        <p><strong>Chico's Stand Challenge:</strong> Pick your neighborhood stand and try to earn <strong>$30 in real profit</strong> (Coins In minus Supplies Out) over 4 fun days!</p>
        <div class="choice-grid">
          <button class="choice-btn" data-stand="lemonade">
            <strong>Sunny Lemonade Stand</strong>
            <div class="small-note" style="margin-top:6px;">Starter pitcher & sign: $6 | Each cup costs $1 in lemons & cups.</div>
          </button>
          <button class="choice-btn" data-stand="cocoa">
            <strong>Cozy Hot Cocoa Cart</strong>
            <div class="small-note" style="margin-top:6px;">Starter thermos & marshmallows: $8 | Each mug costs $1 in cocoa & mugs.</div>
          </button>
        </div>
      `;
      body.querySelectorAll("[data-stand]").forEach((btn) => {
        btn.addEventListener("click", () => {
          stand = btn.dataset.stand === "lemonade"
            ? { name: "Sunny Lemonade Stand", start: 6, unit: 1 }
            : { name: "Cozy Hot Cocoa Cart", start: 8, unit: 1 };
          suppliesOut = stand.start;
          todayWeather = pickRandom(WEATHER_POOL, 1)[0];
          log = [`Bought starter gear for $${stand.start}. Ready for Day 1!`];
          draw();
        });
      });
      return;
    }

    const profit = coinsIn - suppliesOut;
    const finished = day > 4;

    if (finished) {
      const rank = profit >= 45 ? "S" : profit >= 30 ? "A" : "B";
      const score = Math.max(100, profit * 10);
      body.innerHTML = renderArcadeReward({
        crew,
        portal,
        coinsEarned: 175,
        score,
        bestScore,
        rank,
        summaryText: `Your ${stand.name} brought in $${coinsIn} and spent $${suppliesOut} on supplies, leaving $${profit} in real pocket profit!`,
        replayLabel: "Run Another 4-Day Stand"
      });
      body.querySelector("#mission-replay-btn").addEventListener("click", reset);
      return;
    }

    body.innerHTML = `
      <div class="meter-bar-grid">
        <div class="stat-box"><span>Coins Earned</span><strong>$${coinsIn}</strong></div>
        <div class="stat-box"><span>Supplies Cost</span><strong>$${suppliesOut}</strong></div>
        <div class="stat-box"><span>Real Profit</span><strong style="color:${profit >= 30 ? "#24553a" : "#2a1d15"}">$${profit} / $30</strong></div>
      </div>

      <div class="weather-banner">
        <strong>Day ${day} of 4 Forecast: ${todayWeather.label}</strong>
        <span>${todayWeather.tip}</span>
      </div>

      <p>Pick your price per cup today:</p>
      <div class="choice-grid">
        <button class="choice-btn" data-price="1"><strong>$1 a Cup</strong><div class="small-note">Same cost as your supplies! Zero profit per cup.</div></button>
        <button class="choice-btn" data-price="3"><strong>$3 a Cup (Fair Price)</strong><div class="small-note">Happy neighbors AND $2 profit on every cup!</div></button>
        <button class="choice-btn" data-price="8"><strong>$8 a Cup (Way Too Pricey)</strong><div class="small-note">Almost everyone keeps walking past.</div></button>
      </div>

      <div class="chart-box">
        <strong>Stand Notebook</strong>
        <ul style="margin:8px 0 0; padding-left:18px;">${log.map((l) => `<li>${l}</li>`).join("")}</ul>
      </div>
    `;

    body.querySelectorAll("[data-price]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const price = Number(btn.dataset.price);
        let cups = price === 1 ? 10 : price === 3 ? 8 : 1;
        cups = Math.max(1, Math.round(cups * todayWeather.mult));
        const rev = cups * price;
        const cost = cups * stand.unit;
        coinsIn += rev;
        suppliesOut += cost;
        log.push(`Day ${day} (${todayWeather.label}): Sold ${cups} cups at $${price} -> +$${rev} in, -$${cost} supplies (Net +$${rev - cost}).`);
        day += 1;
        todayWeather = pickRandom(WEATHER_POOL, 1)[0];
        if (day > 4) {
          const finalProfit = coinsIn - suppliesOut;
          const rank = finalProfit >= 45 ? "S" : finalProfit >= 30 ? "A" : "B";
          onComplete("chico", 175, Math.max(100, finalProfit * 10), rank);
        }
        draw();
      });
    });
  }

  reset();
}

/* =====================================================================
   KIDS MISSION 5: SYD'S SHINY-THING SHIELD (WAIT 3 DAYS CHALLENGE)
   ===================================================================== */
function runKidsSyd({ body, crew, portal, bestScore, onComplete }) {
  const TEMPTATIONS = [
    { item: "Neon Glow-in-the-Dark Mega Slime", price: 14, hype: "Giant flashing sign says ONLY 2 LEFT!", after3Days: "It dried out on your friend's carpet in 2 days. Glad you kept your $14!", worthy: false },
    { item: "Mystery Blind-Bag Plastic Keychain", price: 11, hype: "You might pull the secret gold figure... or a tiny plastic spoon.", after3Days: "Three days later you totally forgot about it and still have $11 for your big goal!", worthy: false },
    { item: "Giant Talking Banana Plushie", price: 18, hype: "Sings one loud song over and over in the store aisle.", after3Days: "Your ears AND your Spend Jar both thank you for waiting 3 days!", worthy: false },
    { item: "Soccer Shin Guards (Needed for Saturday's Game)", price: 15, hype: "Not flashy, just real gear you planned to buy.", after3Days: "Even after checking your list, you truly need these for Saturday's game. Smart planned buy!", worthy: true },
    { item: "Sparkle Limited-Edition Game Cape", price: 12, hype: "Countdown timer says SALE ENDS IN 9 MINUTES!", after3Days: "Spoiler: The same cape went on sale again next week. Shield saved $12!", worthy: false }
  ];

  let deck = [];
  let idx = 0;
  let coinsSaved = 0;
  let streak = 0;
  let revealText = "";
  let waitingNext = false;
  let done = false;

  function reset() {
    deck = pickRandom(TEMPTATIONS, 4);
    idx = 0;
    coinsSaved = 0;
    streak = 0;
    revealText = "";
    waitingNext = false;
    done = false;
    draw();
  }

  function draw() {
    if (done) {
      const pct = Math.round((streak / deck.length) * 100);
      const rank = getRank(pct);
      const score = streak * 90 + coinsSaved * 3;
      body.innerHTML = renderArcadeReward({
        crew,
        portal,
        coinsEarned: 160,
        score,
        bestScore,
        rank,
        summaryText: `You nailed ${streak} of ${deck.length} temptations with Syd's Shiny-Thing Shield and rescued $${coinsSaved} from impulse buys!`,
        replayLabel: "Play New Shield Round"
      });
      body.querySelector("#mission-replay-btn").addEventListener("click", reset);
      return;
    }

    const card = deck[idx];
    body.innerHTML = `
      <div class="meter-bar-grid">
        <div class="stat-box"><span>Temptation</span><strong>${idx + 1} / ${deck.length}</strong></div>
        <div class="stat-box"><span>Shield Streak</span><strong style="color:#24553a;">${streak}</strong></div>
        <div class="stat-box"><span>Coins Rescued</span><strong style="color:#c65d28;">$${coinsSaved}</strong></div>
      </div>

      <div class="chart-box">
        <span class="eyebrow dark">Store Aisle Alert</span>
        <h3 style="margin:6px 0;">${card.item} ($${card.price})</h3>
        <p>${card.hype}</p>
        ${
          !waitingNext
            ? `
              <div class="choice-grid">
                <button class="choice-btn" data-act="shield"><strong>Activate 3-Day Wait Shield</strong><div class="small-note">Take a photo, wait 3 days, and check if you really want it.</div></button>
                <button class="choice-btn" data-act="buy"><strong>Buy Right Now</strong><div class="small-note">Hand over $${card.price} immediately.</div></button>
              </div>
            `
            : `
              <div class="dinner-prompt-box" style="margin-bottom:14px;">
                <strong>3 Days Later...</strong>
                <p style="margin:6px 0 0;">${revealText}</p>
              </div>
              <button class="btn btn-primary" id="ks-next-btn">${idx + 1 < deck.length ? "Next Store Aisle ->" : "See Final Shield Rank"}</button>
            `
        }
      </div>
    `;

    body.querySelectorAll("[data-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const choseShield = btn.dataset.act === "shield";
        const correct = (!card.worthy && choseShield) || (card.worthy && !choseShield);
        if (correct) {
          streak += 1;
          if (!card.worthy) coinsSaved += card.price;
          revealText = "Smart call! " + card.after3Days;
        } else {
          revealText = "Good lesson! " + card.after3Days;
        }
        waitingNext = true;
        draw();
      });
    });

    const nextBtn = body.querySelector("#ks-next-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (idx + 1 < deck.length) {
          idx += 1;
          waitingNext = false;
          draw();
        } else {
          done = true;
          const pct = Math.round((streak / deck.length) * 100);
          const rank = getRank(pct);
          const score = streak * 90 + coinsSaved * 3;
          onComplete("syd", 160, score, rank);
          draw();
        }
      });
    }
  }

  reset();
}

/* =====================================================================
   KIDS MISSION 6: GABE'S CHORE & ALLOWANCE BUILDER
   ===================================================================== */
function runKidsGabe({ body, crew, portal, bestScore, onComplete }) {
  const CHORES = [
    { id: "c1", name: "Sweep the Front Porch", pay: 5, effort: "Quick 15-min job" },
    { id: "c2", name: "Wash & Vacuum the Family Car", pay: 10, effort: "Big weekend helper" },
    { id: "c3", name: "Pull Garden Weeds for 20 Mins", pay: 7, effort: "Outdoor teamwork" },
    { id: "c4", name: "Fold & Match Laundry Basket", pay: 6, effort: "Indoor pro" },
    { id: "c5", name: "Brush & Walk the Family Dog", pay: 8, effort: "Happy pup bonus" },
    { id: "c6", name: "Organize the Garage Sports Shelf", pay: 9, effort: "Super tidy win" }
  ];

  let goal = 25;
  let earned = 0;
  let goalJar = 0;
  let spendJar = 0;
  let doneChores = new Set();
  let surpriseHandled = false;
  let finished = false;

  function reset() {
    earned = 0;
    goalJar = 0;
    spendJar = 0;
    doneChores = new Set();
    surpriseHandled = false;
    finished = false;
    draw();
  }

  function draw() {
    if (finished) {
      const rank = goalJar >= goal ? "S" : "A";
      const score = goalJar * 12 + spendJar * 5;
      body.innerHTML = renderArcadeReward({
        crew,
        portal,
        coinsEarned: 175,
        score,
        bestScore,
        rank,
        summaryText: `You earned $${earned} from the Family Chore Board, filled your $${goal} Goal Jar ($${goalJar} saved!), and even kept $${spendJar} in Spend!`,
        replayLabel: "Build Another Chore Goal"
      });
      body.querySelector("#mission-replay-btn").addEventListener("click", reset);
      return;
    }

    const showSurprise = earned >= 12 && !surpriseHandled;

    body.innerHTML = `
      <p><strong>Gabe's Family Chore Board:</strong> You want a <strong>$${goal} Deluxe Scooter & Bell</strong>. Pick chores to earn coins! For every chore you finish, 80% climbs into your Goal Jar and 20% goes to your Spend Jar.</p>
      <div class="meter-bar-grid">
        <div class="stat-box"><span>Total Earned</span><strong>$${earned}</strong></div>
        <div class="stat-box"><span>Goal Jar</span><strong style="color:#24553a;">$${goalJar} / $${goal}</strong></div>
        <div class="stat-box"><span>Spend Jar</span><strong style="color:#c65d28;">$${spendJar}</strong></div>
      </div>

      <div class="bar-track" style="margin-bottom:18px;">
        <div class="bar-fill green" style="width:${Math.min(100, Math.round((goalJar / goal) * 100))}%"></div>
      </div>

      ${
        showSurprise
          ? `
            <div class="panel" style="border:2px solid #e5a93b; background:#fffdf7;">
              <span class="eyebrow dark">Surprise Moment!</span>
              <h3>Grandma's Birthday Is Tomorrow ($3 Card & Ribbon)</h3>
              <p>You have $${spendJar} in your Spend Jar. How do you handle the $3 card?</p>
              <div class="choice-grid">
                <button class="choice-btn" data-surp="smart">Pay $3 from your Spend Jar so your Goal Jar stays untouched!</button>
                <button class="choice-btn" data-surp="oops">Empty $10 out of your Goal Jar for extra candy too.</button>
              </div>
            </div>
          `
          : `
            <div class="choice-grid">
              ${CHORES.map((c) => {
                const done = doneChores.has(c.id);
                return `
                  <button class="choice-btn ${done ? "selected" : ""}" data-chore="${c.id}" ${done ? "disabled" : ""}>
                    <strong>${c.name} (+$${c.pay})</strong>
                    <div class="small-note">${done ? "Completed!" : c.effort}</div>
                  </button>
                `;
              }).join("")}
            </div>
          `
      }
    `;

    body.querySelectorAll("[data-chore]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = CHORES.find((x) => x.id === btn.dataset.chore);
        if (!c || doneChores.has(c.id)) return;
        doneChores.add(c.id);
        earned += c.pay;
        const toGoal = Math.max(1, Math.round(c.pay * 0.8));
        goalJar += toGoal;
        spendJar += c.pay - toGoal;
        if (goalJar >= goal && surpriseHandled) {
          finished = true;
          onComplete("gabe", 175, goalJar * 12 + spendJar * 5, "S");
        }
        draw();
      });
    });

    body.querySelectorAll("[data-surp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.surp === "smart") {
          spendJar = Math.max(0, spendJar - 3);
        } else {
          goalJar = Math.max(0, goalJar - 5);
        }
        surpriseHandled = true;
        if (goalJar >= goal) {
          finished = true;
          onComplete("gabe", 175, goalJar * 12 + spendJar * 5, goalJar >= goal ? "S" : "A");
        }
        draw();
      });
    });
  }

  reset();
}

/* =====================================================================
   TEENS MISSION 1 (FREE): MONTEY'S 60-SECOND BANK STATEMENT TAKEDOWN
   ===================================================================== */
function runTeensMontey({ body, crew, portal, bestScore, registerTimer, clearAllTimers, onComplete }) {
  const TRAP_POOL = [
    { name: "PixelQuest Battle Pass+", cost: 12.99, freq: "Monthly auto-renew", note: "Haven't logged in since September.", trap: true },
    { name: "LensMagic Pro Free Trial", cost: 14.99, freq: "Monthly auto-renew", note: "3-day free trial converted 4 months ago.", trap: true },
    { name: "CloudSync Extra 50GB Tier", cost: 4.99, freq: "Monthly auto-renew", note: "Duplicate plan on an old phone.", trap: true },
    { name: "StreamFlix Ad-Free Add-On", cost: 9.99, freq: "Monthly auto-renew", note: "Forgot to cancel after watching one show.", trap: true },
    { name: "FitStreak VIP Coach App", cost: 19.99, freq: "Monthly auto-renew", note: "Opened twice in January.", trap: true },
    { name: "Mystery Snack Box Club", cost: 16.50, freq: "Monthly auto-renew", note: "Stale candy piling up in the pantry.", trap: true },
    { name: "RingTone & Wallpaper VIP", cost: 6.99, freq: "Weekly/Monthly creep", note: "Hidden App Store subscription.", trap: true },
    { name: "TurboVPN Trial Renewal", cost: 11.99, freq: "Monthly auto-renew", note: "Free trial auto-billed every 30 days.", trap: true },
    { name: "AudioBook Credits Unused", cost: 14.95, freq: "Monthly auto-renew", note: "6 unused credits sitting untouched.", trap: true },
    { name: "GamerBoost Priority Queue", cost: 8.99, freq: "Monthly auto-renew", note: "Zero difference in ping, billed monthly.", trap: true },
    { name: "BeatMaker Pro Loop Pack", cost: 13.99, freq: "Monthly auto-renew", note: "Used once for a school project.", trap: true },
    { name: "StudyFlash Premium Tier", cost: 7.99, freq: "Monthly auto-renew", note: "Class ended last semester.", trap: true }
  ];

  const LEGIT_POOL = [
    { name: "City Transit Student Bus Pass", cost: 25.00, freq: "Monthly essential", note: "Daily ride to school and work.", trap: false },
    { name: "Auto Savings Transfer (Roth/Goal)", cost: 40.00, freq: "Monthly savings", note: "Paying yourself first! Keep it.", trap: false },
    { name: "Corner Gas Station Fill-Up", cost: 34.20, freq: "One-time purchase", note: "Fuel for work shifts.", trap: false },
    { name: "Public Library Digital Card", cost: 0.00, freq: "Free resource", note: "Free e-books, movies, and study tools.", trap: false },
    { name: "Running Shoes (Track Season)", cost: 64.00, freq: "One-time purchase", note: "Needed gear, single charge.", trap: false },
    { name: "School Cafeteria Reload", cost: 20.00, freq: "One-time deposit", note: "Actual lunch budget.", trap: false },
    { name: "Part-Time Job Direct Deposit", cost: 215.00, freq: "Paycheck credit (+)", note: "Income landing in your account!", trap: false },
    { name: "Haircut at Local Barber", cost: 24.00, freq: "One-time service", note: "Planned grooming expense.", trap: false }
  ];

  let wave = 1;
  let timeLeft = 60;
  let score = 0;
  let streak = 0;
  let maxStreak = 0;
  let hits = 0;
  let misses = 0;
  let rescuedMonthly = 0;
  let waveItems = [];
  let canceledIds = new Set();
  let statusMsg = "60 seconds on the clock! Flag and cancel the 3 sneaky recurring traps in each wave. Leave real essentials alone.";
  let finished = false;
  let timedOut = false;
  let localBest = bestScore;

  function buildWave(usedNames) {
    const availTraps = TRAP_POOL.filter((t) => !usedNames.has(t.name));
    const traps = pickRandom(availTraps.length >= 3 ? availTraps : TRAP_POOL, 3).map((t, i) => {
      usedNames.add(t.name);
      return { ...t, id: `w${wave}-t${i}` };
    });
    const legits = pickRandom(LEGIT_POOL, 3).map((l, i) => ({ ...l, id: `w${wave}-l${i}` }));
    waveItems = shuffle([...traps, ...legits]);
    canceledIds = new Set();
  }

  let usedTrapNames = new Set();

  function finishRun(wasTimeout) {
    clearAllTimers();
    finished = true;
    timedOut = wasTimeout;
    const totalAttempts = Math.max(1, hits + misses);
    const accuracy = Math.round((hits / totalAttempts) * 100);
    const timeBonus = wasTimeout ? 0 : timeLeft * 10;
    score += timeBonus;
    const rank = wasTimeout && hits < 6 ? "B" : getRank(accuracy);
    const coinsEarned = rank === "S" ? 200 : rank === "A" ? 160 : 120;
    localBest = Math.max(localBest, score);
    onComplete("montey", coinsEarned, score, rank);
    draw();
  }

  function startRun() {
    clearAllTimers();
    wave = 1;
    timeLeft = 60;
    score = 0;
    streak = 0;
    maxStreak = 0;
    hits = 0;
    misses = 0;
    rescuedMonthly = 0;
    usedTrapNames = new Set();
    finished = false;
    timedOut = false;
    statusMsg = "New randomized bank statement loaded! Cancel all 3 traps per wave before the 60-second clock hits zero.";
    buildWave(usedTrapNames);
    registerTimer(
      setInterval(() => {
        if (finished) return;
        timeLeft -= 1;
        const clockEl = body.querySelector("#montey-clock");
        if (clockEl) {
          clockEl.textContent = `${timeLeft}s`;
          if (timeLeft <= 15) clockEl.style.color = "#b83227";
        }
        if (timeLeft <= 0) {
          finishRun(true);
        }
      }, 1000)
    );
    draw();
  }

  function draw() {
    const rescued5Yr = Math.round(rescuedMonthly * 60);
    const totalAttempts = Math.max(1, hits + misses);
    const accuracy = Math.round((hits / totalAttempts) * 100);
    const mult = Math.min(5, 1 + Math.floor(streak / 2));

    if (finished) {
      const rank = timedOut && hits < 6 ? "B" : getRank(accuracy);
      const coinsEarned = rank === "S" ? 200 : rank === "A" ? 160 : 120;
      body.innerHTML = renderArcadeReward({
        crew,
        portal,
        coinsEarned,
        score,
        bestScore: localBest,
        rank,
        summaryText: `${
          timedOut ? "Time expired, solid audit!" : `Cleared all 3 waves with ${timeLeft}s left!`
        } You canceled $${rescuedMonthly.toFixed(2)}/mo in hidden leaks (rescuing $${rescued5Yr.toLocaleString()} over 5 years) with ${accuracy}% accuracy and a ${maxStreak}x max streak.`,
        replayLabel: "Run New Statement (Randomized)"
      });
      body.querySelector("#mission-replay-btn").addEventListener("click", startRun);
      return;
    }

    body.innerHTML = `
      <div class="arcade-hud">
        <div class="stat-box"><span>Time Left</span><strong id="montey-clock" style="color:${timeLeft <= 15 ? "#b83227" : "#2a1d15"}">${timeLeft}s</strong></div>
        <div class="stat-box"><span>Wave / Streak</span><strong style="color:#c65d28;">W${wave}/3 | ${mult}x</strong></div>
        <div class="stat-box"><span>5-Yr Cash Rescued</span><strong style="color:#24553a;">$${rescued5Yr.toLocaleString()}</strong></div>
        <div class="stat-box"><span>Score / Acc</span><strong>${score} (${accuracy}%)</strong></div>
      </div>

      <p class="small-note" style="font-weight:700; margin:10px 0 12px;">${statusMsg}</p>

      <div class="statement-list">
        ${waveItems
          .map((item) => {
            const isCanceled = canceledIds.has(item.id);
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
                    : `<button class="btn btn-primary" data-cancel="${item.id}" style="padding:8px 14px; font-size:0.84rem;">Cancel Trap</button>`
                }
              </div>
            </div>
          `;
          })
          .join("")}
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-top:12px;">
        <span class="small-note">Personal Best: <strong>${localBest}</strong> pts</span>
        <button class="btn btn-ghost" id="montey-reroll-btn">Run New Statement (Randomized)</button>
      </div>
    `;

    body.querySelector("#montey-reroll-btn").addEventListener("click", startRun);

    body.querySelectorAll("[data-cancel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = waveItems.find((i) => i.id === btn.dataset.cancel);
        if (!item) return;
        if (item.trap) {
          canceledIds.add(item.id);
          hits += 1;
          streak += 1;
          maxStreak = Math.max(maxStreak, streak);
          const m = Math.min(5, 1 + Math.floor(streak / 2));
          score += 100 * m;
          rescuedMonthly += item.cost;
          statusMsg = `Sniped "${item.name}"! +${100 * m} pts ($${Math.round(item.cost * 60)} saved over 5 yrs).`;

          const waveCleared = waveItems.filter((i) => i.trap).every((i) => canceledIds.has(i.id));
          if (waveCleared) {
            if (wave < 3) {
              wave += 1;
              statusMsg = `Wave ${wave - 1} cleared! Loading Wave ${wave} statement...`;
              buildWave(usedTrapNames);
              draw();
            } else {
              finishRun(false);
            }
          } else {
            draw();
          }
        } else {
          misses += 1;
          streak = 0;
          score = Math.max(0, score - 60);
          statusMsg = `False alarm! "${item.name}" is a real essential or one-time item (-60 pts, streak reset).`;
          draw();
          const row = body.querySelector(`[data-row="${item.id}"]`);
          if (row) row.classList.add("wrong");
        }
      });
    });
  }

  startRun();
}

/* =====================================================================
   TEENS MISSION 2: MINA'S 50/30/20 REAL-LIFE PAYCHECK BALANCER
   ===================================================================== */
function runTeensMina({ body, crew, portal, bestScore, onComplete }) {
  const SURPRISES = [
    {
      title: "Cracked Phone Screen ($65 Repair)",
      desc: "Your phone slipped off the bleachers. You need it for work shifts.",
      opts: [
        { label: "Pull from your Future/Emergency buffer and keep bills covered.", ok: true, cashDelta: -65, note: "Emergency buffers exist for exact moments like this!" },
        { label: "Put it on a high-APR buy-now-pay-later plan and spend Wants anyway.", ok: false, cashDelta: -90, note: "BNPL fees and late penalties eat your next paycheck." }
      ]
    },
    {
      title: "Last-Minute Concert Ticket Drop ($95)",
      desc: "Your favorite band added a Friday show. Your Wants bucket is tight.",
      opts: [
        { label: "Check Wants first. Only go if Wants covers it without raiding Needs or Future.", ok: true, cashDelta: 0, note: "Clean 50/30/20 discipline protects rent/gas and savings." },
        { label: "Raid your Gas/Needs bucket and hope your tank lasts.", ok: false, cashDelta: -45, note: "Raiding Needs causes mid-month panic." }
      ]
    },
    {
      title: "Flat Bike/Car Tire ($50 Patch)",
      desc: "Nail in the tire right before your Saturday shift.",
      opts: [
        { label: "Cover it cleanly from your Needs/Buffer, then trim one coffee run.", ok: true, cashDelta: -50, note: "Zero stress when your budget leaves breathing room." },
        { label: "Skip your Saturday shift and lose $120 in wages.", ok: false, cashDelta: -120, note: "Fixing the tire immediately saves way more income." }
      ]
    },
    {
      title: "Friend's Birthday Dinner Out ($40)",
      desc: "Group dinner at a burger spot this weekend.",
      opts: [
        { label: "Pay smoothly out of your 30% Wants bucket, zero guilt!", ok: true, cashDelta: -40, note: "That is why Mina puts a real 30% Wants bucket in the plan!" },
        { label: "Raid your Future Savings jar instead of budgeting Wants.", ok: false, cashDelta: -40, note: "Keep your Future jar locked for big goals." }
      ]
    }
  ];

  let paycheck = 480;
  let needs = 240;
  let wants = 140;
  let future = 100;
  let phase = "split";
  let events = [];
  let idx = 0;
  let goodCalls = 0;
  let feedback = "";

  function reset() {
    paycheck = [360, 400, 440, 480, 520, 600][Math.floor(Math.random() * 6)];
    needs = Math.round((paycheck * 0.5) / 10) * 10;
    wants = Math.round((paycheck * 0.3) / 10) * 10;
    future = paycheck - needs - wants;
    phase = "split";
    events = pickRandom(SURPRISES, 3);
    idx = 0;
    goodCalls = 0;
    feedback = "";
    draw();
  }

  function draw() {
    const total = needs + wants + future;
    const nPct = Math.round((needs / paycheck) * 100);
    const wPct = Math.round((wants / paycheck) * 100);
    const fPct = Math.round((future / paycheck) * 100);
    const balanced = total === paycheck && fPct >= 15 && nPct >= 40 && wPct <= 40;

    if (phase === "split") {
      body.innerHTML = `
        <p><strong>Mina's Briefing:</strong> Your net paycheck just hit: <strong>$${paycheck}</strong>! Aim close to the <strong>50% Needs / 30% Wants / 20% Future</strong> split, then survive 3 randomized monthly surprises.</p>
        <div class="meter-bar-grid">
          <div class="stat-box"><span>Needs (${nPct}%)</span><strong>$${needs}</strong></div>
          <div class="stat-box"><span>Wants (${wPct}%)</span><strong>$${wants}</strong></div>
          <div class="stat-box"><span>Future (${fPct}%)</span><strong>$${future}</strong></div>
        </div>
        <div class="slider-grid">
          <div class="slider-card"><label><strong>Needs (Target ~50%): $${needs}</strong></label><input type="range" id="tm-needs" min="0" max="${paycheck}" step="10" value="${needs}" /></div>
          <div class="slider-card"><label><strong>Wants (Target ~30%): $${wants}</strong></label><input type="range" id="tm-wants" min="0" max="${paycheck}" step="10" value="${wants}" /></div>
          <div class="slider-card"><label><strong>Future (Target 20%+): $${future}</strong></label><input type="range" id="tm-future" min="0" max="${paycheck}" step="10" value="${future}" /></div>
        </div>
        <p><strong>Allocated:</strong> $${total} / $${paycheck} ${balanced ? "(Healthy 50/30/20 Balance!)" : "(Match total to $" + paycheck + " with at least 15% Future and 40%+ Needs)"}</p>
        <button class="btn btn-primary" id="tm-lock" ${balanced ? "" : "disabled"}>Lock Paycheck Plan & Face Real Life</button>
      `;
      body.querySelector("#tm-needs").addEventListener("input", (e) => { needs = Number(e.target.value); draw(); });
      body.querySelector("#tm-wants").addEventListener("input", (e) => { wants = Number(e.target.value); draw(); });
      body.querySelector("#tm-future").addEventListener("input", (e) => { future = Number(e.target.value); draw(); });
      body.querySelector("#tm-lock").addEventListener("click", () => { phase = "events"; draw(); });
      return;
    }

    if (phase === "events") {
      const ev = events[idx];
      body.innerHTML = `
        <div class="meter-bar-grid">
          <div class="stat-box"><span>Needs</span><strong>$${needs}</strong></div>
          <div class="stat-box"><span>Wants</span><strong>$${wants}</strong></div>
          <div class="stat-box"><span>Future</span><strong>$${future}</strong></div>
        </div>
        <span class="eyebrow dark">Surprise Event ${idx + 1} of 3</span>
        <h3>${ev.title}</h3>
        <p>${ev.desc}</p>
        <div class="choice-grid">
          ${ev.opts.map((o, i) => `<button class="choice-btn" data-opt="${i}">${o.label}</button>`).join("")}
        </div>
        <div class="small-note" style="font-weight:700; color:#b83227;">${feedback}</div>
      `;
      body.querySelectorAll("[data-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const opt = ev.opts[Number(btn.dataset.opt)];
          if (opt.ok) goodCalls += 1;
          feedback = opt.note;
          if (idx + 1 < events.length) {
            idx += 1;
            draw();
          } else {
            phase = "done";
            const pct = Math.round((goodCalls / events.length) * 100);
            const rank = getRank(pct);
            const score = goodCalls * 120 + fPct * 4;
            onComplete("mina", 175, score, rank);
            draw();
          }
        });
      });
      return;
    }

    const pct = Math.round((goodCalls / events.length) * 100);
    const rank = getRank(pct);
    const score = goodCalls * 120 + fPct * 4;
    body.innerHTML = renderArcadeReward({
      crew,
      portal,
      coinsEarned: 175,
      score,
      bestScore,
      rank,
      summaryText: `You balanced a $${paycheck} paycheck (${nPct}/${wPct}/${fPct}) and made ${goodCalls} of 3 smart real-life calls under pressure.`,
      replayLabel: "Run New Paycheck & Surprises"
    });
    body.querySelector("#mission-replay-btn").addEventListener("click", reset);
  }

  reset();
}

/* =====================================================================
   TEENS MISSION 3: OLLIE'S COMPOUND INTEREST TIME MACHINE + TIMED CHALLENGE
   ===================================================================== */
function calcFVWeekly(weekly, ratePct, startAge, endAge) {
  const years = Math.max(1, endAge - startAge);
  const r = ratePct / 100 / 52;
  const n = years * 52;
  const fv = weekly * ((Math.pow(1 + r, n) - 1) / r);
  const contributed = weekly * n;
  return { fv, contributed, growth: fv - contributed };
}

function runTeensOllie({ body, crew, portal, bestScore, registerTimer, clearAllTimers, onComplete }) {
  const CHALLENGES = [
    { target: 400000, maxWeekly: 25, fixedRate: 8, text: "Hit at least $400,000 by age 60 using $25/wk or less at 8% growth!" },
    { target: 650000, maxWeekly: 35, fixedRate: 8, text: "Hit at least $650,000 by age 60 using $35/wk or less at 8% growth!" },
    { target: 500000, maxWeekly: 30, fixedRate: 8, text: "Cross $500,000 by age 60 while keeping weekly savings at $30/wk or less!" }
  ];

  let weekly = 20;
  let startAge = 16;
  let rate = 8;
  let mode = "explore"; // explore -> challenge -> done
  let chal = CHALLENGES[0];
  let timeLeft = 30;
  let score = 0;

  function startChallenge() {
    clearAllTimers();
    chal = pickRandom(CHALLENGES, 1)[0];
    mode = "challenge";
    timeLeft = 30;
    startAge = 24;
    weekly = 15;
    rate = chal.fixedRate;
    registerTimer(
      setInterval(() => {
        if (mode !== "challenge") return;
        timeLeft -= 1;
        const c = body.querySelector("#ollie-clock");
        if (c) c.textContent = `${timeLeft}s`;
        if (timeLeft <= 0) {
          clearAllTimers();
          mode = "done";
          score = 180;
          onComplete("ollie", 160, score, "B");
          draw();
        }
      }, 1000)
    );
    draw();
  }

  function draw() {
    const early = calcFVWeekly(weekly, rate, startAge, 60);
    const late = calcFVWeekly(weekly, rate, 30, 60);
    const maxVal = Math.max(early.fv, late.fv, chal.target, 1);

    if (mode === "done") {
      const rank = timeLeft >= 18 ? "S" : timeLeft >= 8 ? "A" : "B";
      body.innerHTML = renderArcadeReward({
        crew,
        portal,
        coinsEarned: 185,
        score,
        bestScore,
        rank,
        summaryText: `Starting at age ${startAge} with $${weekly}/wk at ${rate}% reaches $${Math.round(early.fv).toLocaleString()} by age 60 (vs. $${Math.round(late.fv).toLocaleString()} if waiting until 30).`,
        replayLabel: "Run New Timed Target Challenge"
      });
      body.querySelector("#mission-replay-btn").addEventListener("click", startChallenge);
      return;
    }

    const hitTarget = mode === "challenge" && early.fv >= chal.target && weekly <= chal.maxWeekly;

    body.innerHTML = `
      ${
        mode === "challenge"
          ? `
            <div class="weather-banner" style="background:#fdf3dc; border-color:#e5a93b;">
              <strong>BEAT THE TARGET (${timeLeft}s left): ${chal.text}</strong>
              <span id="ollie-clock" style="font-weight:800;">${timeLeft}s</span>
            </div>
          `
          : `<p><strong>Ollie's Briefing:</strong> Test the live Compound Interest Time Machine below, then launch the 30-second <strong>Beat the Target</strong> challenge!</p>`
      }

      <div class="slider-grid">
        <div class="slider-card">
          <label><strong>Weekly Invested: $${weekly}/wk ${mode === "challenge" ? `(Max $${chal.maxWeekly})` : ""}</strong></label>
          <input type="range" id="to-weekly" min="5" max="50" step="5" value="${weekly}" />
        </div>
        <div class="slider-card">
          <label><strong>Starting Age: Age ${startAge}</strong></label>
          <input type="range" id="to-age" min="12" max="28" step="1" value="${startAge}" />
        </div>
        <div class="slider-card">
          <label><strong>Annual Return: ${rate}%</strong></label>
          <input type="range" id="to-rate" min="5" max="10" step="1" value="${rate}" ${mode === "challenge" ? "disabled" : ""} />
        </div>
      </div>

      <div class="chart-box">
        <h3 style="margin-bottom:12px;">Wealth at Age 60: Starting at ${startAge} vs. Waiting Until 30</h3>
        <div style="margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; font-weight:700; margin-bottom:5px;">
            <span>Early Starter (Age ${startAge})</span>
            <span style="color:#24553a;">$${Math.round(early.fv).toLocaleString()}</span>
          </div>
          <div class="bar-track"><div class="bar-fill green" style="width:${Math.round((early.fv / maxVal) * 100)}%"></div></div>
          <div class="small-note">Your cash: $${Math.round(early.contributed).toLocaleString()} | Compound growth: <strong>$${Math.round(early.growth).toLocaleString()}</strong></div>
        </div>
        <div>
          <div style="display:flex; justify-content:space-between; font-weight:700; margin-bottom:5px;">
            <span>Late Starter (Waits until Age 30)</span>
            <span style="color:#b83227;">$${Math.round(late.fv).toLocaleString()}</span>
          </div>
          <div class="bar-track"><div class="bar-fill red" style="width:${Math.round((late.fv / maxVal) * 100)}%"></div></div>
          <div class="small-note">Your cash: $${Math.round(late.contributed).toLocaleString()} | Compound growth: $${Math.round(late.growth).toLocaleString()}</div>
        </div>
      </div>

      ${
        mode === "explore"
          ? `<button class="btn btn-primary" id="to-start-chal">Launch 30-Second Beat the Target Challenge</button>`
          : `
            <button class="btn btn-primary" id="to-lock-chal" ${hitTarget ? "" : "disabled"}>
              ${hitTarget ? "Target Crushed! Lock In Win" : `Need $${chal.target.toLocaleString()}+ with $${chal.maxWeekly}/wk or less`}
            </button>
          `
      }
    `;

    body.querySelector("#to-weekly").addEventListener("input", (e) => { weekly = Number(e.target.value); draw(); });
    body.querySelector("#to-age").addEventListener("input", (e) => { startAge = Number(e.target.value); draw(); });
    body.querySelector("#to-rate").addEventListener("input", (e) => { rate = Number(e.target.value); draw(); });

    const startBtn = body.querySelector("#to-start-chal");
    if (startBtn) startBtn.addEventListener("click", startChallenge);

    const lockBtn = body.querySelector("#to-lock-chal");
    if (lockBtn) {
      lockBtn.addEventListener("click", () => {
        clearAllTimers();
        mode = "done";
        score = 220 + timeLeft * 12;
        const rank = timeLeft >= 18 ? "S" : timeLeft >= 8 ? "A" : "B";
        onComplete("ollie", 185, score, rank);
        draw();
      });
    }
  }

  draw();
}

/* =====================================================================
   TEENS MISSION 4: CHICO'S 5-DAY FIRST $100 SIDE HUSTLE SIM (DYNAMIC)
   ===================================================================== */
function runTeensChico({ body, crew, portal, bestScore, onComplete }) {
  const HUSTLES = [
    { id: "detail", name: "Driveway Car Detailing", startup: 24, unit: 4, fairPrice: 30, baseDemand: 2.2, desc: "High ticket per driveway; weather sensitive." },
    { id: "shoes", name: "Sneaker Deep-Clean Service", startup: 18, unit: 2, fairPrice: 15, baseDemand: 4.0, desc: "Steady school & team word-of-mouth." },
    { id: "yard", name: "Leaf & Yard Cleanup Crew", startup: 20, unit: 3, fairPrice: 25, baseDemand: 2.6, desc: "Neighbors love weekend help." },
    { id: "tech", name: "Neighborhood Tech & Wi-Fi Setup", startup: 10, unit: 1, fairPrice: 22, baseDemand: 2.5, desc: "Ultra-low cost, huge referral bonus." }
  ];

  const EVENTS = [
    { label: "Glowing Neighborhood Group Post", mult: 1.45, note: "A happy neighbor tagged your service!" },
    { label: "Perfect Sunny Saturday", mult: 1.3, note: "Everyone is outdoors and spotting your work." },
    { label: "Sudden Rain Shower", mult: 0.72, note: "Slower foot traffic, smart pricing protects margin." },
    { label: "Local School Event Rush", mult: 1.25, note: "Parents busy and happy to pay for help." },
    { label: "Quiet Weekday Afternoon", mult: 0.9, note: "Normal steady demand." }
  ];

  let selected = null;
  let day = 1;
  let revenue = 0;
  let costs = 0;
  let rep = 1.0;
  let todayEvent = EVENTS[0];
  let log = [];

  function reset() {
    selected = null;
    day = 1;
    revenue = 0;
    costs = 0;
    rep = 1.0;
    todayEvent = pickRandom(EVENTS, 1)[0];
    log = [];
    draw();
  }

  function draw() {
    if (!selected) {
      body.innerHTML = `
        <p><strong>Chico's 5-Day Challenge:</strong> Launch a real teen side hustle, track startup & supply costs, adapt to daily weather and word-of-mouth events, and beat <strong>$100 in true net profit</strong> in 5 days!</p>
        <div class="choice-grid">
          ${HUSTLES.map(
            (h) => `
            <button class="choice-btn" data-h="${h.id}">
              <strong>${h.name}</strong>
              <div class="small-note" style="margin-top:6px;">${h.desc}</div>
              <div class="small-note" style="margin-top:6px;">Startup: $${h.startup} | Supply/job: $${h.unit} | Fair rate: ~$${h.fairPrice}</div>
            </button>
          `
          ).join("")}
        </div>
      `;
      body.querySelectorAll("[data-h]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selected = HUSTLES.find((h) => h.id === btn.dataset.h);
          costs = selected.startup;
          todayEvent = pickRandom(EVENTS, 1)[0];
          log = [`Invested $${selected.startup} in startup gear for ${selected.name}.`];
          draw();
        });
      });
      return;
    }

    const profit = revenue - costs;
    if (day > 5) {
      const rank = profit >= 165 ? "S" : profit >= 100 ? "A" : "B";
      const score = Math.max(100, profit * 4);
      body.innerHTML = renderArcadeReward({
        crew,
        portal,
        coinsEarned: profit >= 100 ? 200 : 120,
        score,
        bestScore,
        rank,
        summaryText: `Over 5 dynamic days, ${selected.name} generated $${revenue} revenue minus $${costs} costs = $${profit} real net profit!`,
        replayLabel: "Run New 5-Day Hustle (Dynamic)"
      });
      body.querySelector("#mission-replay-btn").addEventListener("click", reset);
      return;
    }

    const lowP = Math.max(selected.unit + 2, Math.round(selected.fairPrice * 0.6));
    const highP = Math.round(selected.fairPrice * 1.9);

    body.innerHTML = `
      <div class="meter-bar-grid meter-4">
        <div class="stat-box"><span>Day</span><strong>${day} / 5</strong></div>
        <div class="stat-box"><span>Revenue</span><strong>$${revenue}</strong></div>
        <div class="stat-box"><span>Total Costs</span><strong>$${costs}</strong></div>
        <div class="stat-box"><span>Net Profit</span><strong style="color:${profit >= 100 ? "#24553a" : "#2a1d15"}">$${profit}</strong></div>
      </div>

      <div class="weather-banner">
        <strong>Day ${day} Market Event: ${todayEvent.label}</strong>
        <span>${todayEvent.note} | Reputation Boost: ${rep.toFixed(2)}x</span>
      </div>

      <p>Choose your pricing & promo play for Day ${day}:</p>
      <div class="choice-grid">
        <button class="choice-btn" data-play="low"><strong>Discount Volume ($${lowP})</strong><div class="small-note">Higher volume, thin margin per job.</div></button>
        <button class="choice-btn" data-play="fair"><strong>Smart Fair Price ($${selected.fairPrice})</strong><div class="small-note">Healthy margin + boosts word-of-mouth reputation!</div></button>
        <button class="choice-btn" data-play="promo"><strong>Fair Price + $8 Flyer Promo</strong><div class="small-note">Spend $8 upfront to attract extra bookings today.</div></button>
        <button class="choice-btn" data-play="high"><strong>Overpriced ($${highP})</strong><div class="small-note">Almost all neighbors decline.</div></button>
      </div>

      <div class="chart-box">
        <strong>5-Day Profit & Loss Ledger</strong>
        <ul style="margin:8px 0 0; padding-left:18px;">${log.map((l) => `<li>${l}</li>`).join("")}</ul>
      </div>
    `;

    body.querySelectorAll("[data-play]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const play = btn.dataset.play;
        let price = selected.fairPrice;
        let promoCost = 0;
        let demandMod = 1.0;

        if (play === "low") {
          price = lowP;
          demandMod = 1.3;
        } else if (play === "fair") {
          rep = Math.min(1.5, rep + 0.12);
        } else if (play === "promo") {
          promoCost = 8;
          demandMod = 1.55;
          rep = Math.min(1.5, rep + 0.1);
        } else if (play === "high") {
          price = highP;
          demandMod = 0.25;
          rep = Math.max(0.75, rep - 0.1);
        }

        const jitter = 0.88 + Math.random() * 0.28;
        const jobs = Math.max(1, Math.round(selected.baseDemand * todayEvent.mult * demandMod * rep * jitter));
        const dayRev = jobs * price;
        const dayCost = jobs * selected.unit + promoCost;
        revenue += dayRev;
        costs += dayCost;
        log.push(`Day ${day} (${todayEvent.label}): ${jobs} jobs @ $${price} -> +$${dayRev} rev, -$${dayCost} cost (Net ${dayRev - dayCost >= 0 ? "+" : ""}$${dayRev - dayCost}).`);
        day += 1;
        todayEvent = pickRandom(EVENTS, 1)[0];

        if (day > 5) {
          const finalProfit = revenue - costs;
          const rank = finalProfit >= 165 ? "S" : finalProfit >= 100 ? "A" : "B";
          onComplete("chico", finalProfit >= 100 ? 200 : 120, Math.max(100, finalProfit * 4), rank);
        }
        draw();
      });
    });
  }

  reset();
}

/* =====================================================================
   TEENS MISSION 5: SYD'S 24% APR & CAR PAYMENT TRAP DODGER
   ===================================================================== */
function runTeensSyd({ body, crew, portal, bestScore, onComplete }) {
  const DILEMMAS = [
    {
      q: "A car dealer says: 'Don't look at the $18,000 sticker, it's ONLY $345 a month for 72 months at 13.5% APR!' What is the real total paid?",
      opts: [
        { text: "About $24,840 ($6,840 handed away in pure interest!). Walk away or buy a reliable cash car.", ok: true, saved: 6840 },
        { text: "Exactly $18,000 because monthly payments never add interest.", ok: false, saved: 0 }
      ]
    },
    {
      q: "You charge $300 in gear on a 24% APR credit card and only pay the minimum every month. How do you pay $0 interest instead?",
      opts: [
        { text: "Pay the FULL statement balance on time every single month.", ok: true, saved: 210 },
        { text: "Only pay the $25 minimum and ignore the interest line.", ok: false, saved: 0 }
      ]
    },
    {
      q: "A hoodie site pushes '4 Easy Payments with BNPL!' You miss one payment due date and get hit with a $10 late fee plus a $35 bank overdraft.",
      opts: [
        { text: "Dodge BNPL entirely. Only buy wants when full cash is sitting in your account.", ok: true, saved: 45 },
        { text: "Stack 4 different BNPL plans at once so it feels cheaper.", ok: false, saved: 0 }
      ]
    },
    {
      q: "At checkout, the cashier says: 'Save 15% today on your $150 cart by opening our 28.99% APR store credit card!' You cannot pay it off for a year.",
      opts: [
        { text: "Skip the card! 29% interest wipes out the $22.50 discount fast.", ok: true, saved: 44 },
        { text: "Always open every store card offered at the register.", ok: false, saved: 0 }
      ]
    }
  ];

  let price = 160;
  let carLoan = 14000;
  let deck = [];
  let idx = 0;
  let dodgedCount = 0;
  let debtDodged = 0;
  let feedback = "";
  let done = false;

  function reset() {
    deck = shuffle(DILEMMAS);
    idx = 0;
    dodgedCount = 0;
    debtDodged = 0;
    feedback = "";
    done = false;
    draw();
  }

  function draw() {
    const ccTotal = Math.round(price * 1.68);
    const carRate = 0.13 / 12;
    const carPmt = (carLoan * carRate) / (1 - Math.pow(1 + carRate, -72));
    const carInterest = Math.round(carPmt * 72 - carLoan);

    if (done) {
      const pct = Math.round((dodgedCount / deck.length) * 100);
      const rank = getRank(pct);
      const score = dodgedCount * 100 + Math.round(debtDodged / 25);
      body.innerHTML = renderArcadeReward({
        crew,
        portal,
        coinsEarned: 185,
        score,
        bestScore,
        rank,
        summaryText: `You dodged ${dodgedCount} of ${deck.length} financing traps and kept $${debtDodged.toLocaleString()} out of high-APR lenders' pockets!`,
        replayLabel: "Play New Trap Showdown"
      });
      body.querySelector("#mission-replay-btn").addEventListener("click", reset);
      return;
    }

    const d = deck[idx];
    body.innerHTML = `
      <p><strong>Syd's Trap Lab:</strong> Slide both calculators below to watch 24% APR minimum payments and 72-month car loans balloon real prices, then dodge all 4 real-world traps.</p>
      <div class="slider-grid" style="grid-template-columns:1fr 1fr;">
        <div class="slider-card">
          <label><strong>Credit Card Purchase (24% APR Min Pay): $${price}</strong></label>
          <input type="range" id="ts-price" min="80" max="500" step="20" value="${price}" />
          <div class="small-note" style="margin-top:6px;">Cash: <strong>$${price}</strong> vs. Minimums: <strong style="color:#b83227;">$${ccTotal} (+$${ccTotal - price} lost)</strong></div>
        </div>
        <div class="slider-card">
          <label><strong>72-Mo First Car Loan (13% APR): $${carLoan.toLocaleString()}</strong></label>
          <input type="range" id="ts-car" min="6000" max="24000" step="1000" value="${carLoan}" />
          <div class="small-note" style="margin-top:6px;">Payment: <strong>$${Math.round(carPmt)}/mo</strong> | Interest Lost: <strong style="color:#b83227;">$${carInterest.toLocaleString()}</strong></div>
        </div>
      </div>

      <div class="panel" style="margin-bottom:0;">
        <span class="eyebrow dark">Trap ${idx + 1} of ${deck.length} | Debt Dodged: $${debtDodged.toLocaleString()}</span>
        <h3>${d.q}</h3>
        <div class="choice-grid">
          ${d.opts.map((o, i) => `<button class="choice-btn" data-opt="${i}">${o.text}</button>`).join("")}
        </div>
        <div class="small-note" style="font-weight:700; color:#b83227;">${feedback}</div>
      </div>
    `;

    body.querySelector("#ts-price").addEventListener("input", (e) => { price = Number(e.target.value); draw(); });
    body.querySelector("#ts-car").addEventListener("input", (e) => { carLoan = Number(e.target.value); draw(); });

    body.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const opt = d.opts[Number(btn.dataset.opt)];
        if (opt.ok) {
          dodgedCount += 1;
          debtDodged += opt.saved;
          feedback = "";
        } else {
          feedback = "Ouch, that one feeds the bank! Look closely at the total cost, not the tiny monthly payment.";
        }
        if (idx + 1 < deck.length) {
          idx += 1;
          draw();
        } else {
          done = true;
          const pct = Math.round((dodgedCount / deck.length) * 100);
          const rank = getRank(pct);
          const score = dodgedCount * 100 + Math.round(debtDodged / 25);
          onComplete("syd", 185, score, rank);
          draw();
        }
      });
    });
  }

  reset();
}

/* =====================================================================
   TEENS MISSION 6: GABE'S REAL FIRST PAYCHECK DECODER
   ===================================================================== */
function runTeensGabe({ body, crew, portal, bestScore, onComplete }) {
  let wage = 16;
  let hours = 14;
  let stateTaxOn = true;
  let idx = 0;
  let correct = 0;
  let done = false;
  let feedback = "";

  const QUIZ = [
    {
      q: "You budget for gas and savings from your first job. Which pay stub line should you ALWAYS budget from?",
      opts: [
        { text: "Net Take-Home Pay (what actually lands in your bank account).", ok: true },
        { text: "Gross Pay before Federal, Social Security, and Medicare come out.", ok: false }
      ]
    },
    {
      q: "What are the two FICA payroll taxes deducted from virtually every W-2 paycheck (totaling 7.65%)?",
      opts: [
        { text: "Social Security (6.2%) and Medicare (1.45%).", ok: true },
        { text: "Wi-Fi Fee and Coffee Surcharge.", ok: false }
      ]
    },
    {
      q: "If too much Federal Income Tax was withheld from your teen summer job checks all year, what happens when you file your tax return?",
      opts: [
        { text: "You receive the overpaid Federal withholding back as a tax refund.", ok: true },
        { text: "It disappears forever even if you earned below the standard deduction.", ok: false }
      ]
    }
  ];

  function reset() {
    wage = 16;
    hours = 14;
    stateTaxOn = true;
    idx = 0;
    correct = 0;
    done = false;
    feedback = "";
    draw();
  }

  function draw() {
    const gross = wage * hours;
    const fed = +(gross * 0.09).toFixed(2);
    const ss = +(gross * 0.062).toFixed(2);
    const med = +(gross * 0.0145).toFixed(2);
    const state = stateTaxOn ? +(gross * 0.04).toFixed(2) : 0;
    const net = +(gross - fed - ss - med - state).toFixed(2);

    if (done) {
      const pct = Math.round((correct / QUIZ.length) * 100);
      const rank = getRank(pct);
      const score = correct * 125 + 50;
      body.innerHTML = renderArcadeReward({
        crew,
        portal,
        coinsEarned: 200,
        score,
        bestScore,
        rank,
        summaryText: `You scored ${correct} of ${QUIZ.length} on Gabe's Pay Stub Audit and decoded Gross ($${gross.toFixed(2)}) vs. Net Take-Home ($${net.toFixed(2)}) like a Family CFO.`,
        replayLabel: "Decode Another Paycheck"
      });
      body.querySelector("#mission-replay-btn").addEventListener("click", reset);
      return;
    }

    const q = QUIZ[idx];
    body.innerHTML = `
      <p><strong>Gabe's Pay Stub Lab:</strong> Adjust hourly wage, weekly hours, and state income tax to inspect a realistic teen W-2 stub, then clear the 3-question CFO Audit.</p>
      <div class="slider-grid">
        <div class="slider-card"><label><strong>Hourly Wage: $${wage}/hr</strong></label><input type="range" id="tg-wage" min="11" max="26" step="1" value="${wage}" /></div>
        <div class="slider-card"><label><strong>Hours Worked: ${hours} hrs/wk</strong></label><input type="range" id="tg-hours" min="6" max="25" step="1" value="${hours}" /></div>
        <div class="slider-card">
          <label><strong>State Income Tax</strong></label>
          <div style="margin-top:10px;">
            <button class="btn ${stateTaxOn ? "btn-primary" : "btn-ghost"}" id="tg-state-btn" style="padding:8px 12px; font-size:0.84rem;">
              ${stateTaxOn ? "State Tax ON (~4%)" : "No State Tax (e.g. WA/TX/FL)"}
            </button>
          </div>
        </div>
      </div>

      <div class="chart-box">
        <h3>Weekly W-2 Pay Stub</h3>
        <div class="statement-list">
          <div class="statement-row"><div><strong>Gross Pay</strong><div class="small-note">${hours} hrs x $${wage}/hr</div></div><strong>$${gross.toFixed(2)}</strong></div>
          <div class="statement-row"><div><strong>Federal Withholding (~9%)</strong><div class="small-note">Based on your W-4 form</div></div><strong style="color:#b83227;">-$${fed.toFixed(2)}</strong></div>
          <div class="statement-row"><div><strong>FICA: Social Security (6.2%) + Medicare (1.45%)</strong><div class="small-note">Standard payroll deductions on W-2 jobs</div></div><strong style="color:#b83227;">-$${(ss + med).toFixed(2)}</strong></div>
          ${stateTaxOn ? `<div class="statement-row"><div><strong>State Income Tax (~4%)</strong><div class="small-note">Varies by state (0% in WA, TX, FL, NV, etc.)</div></div><strong style="color:#b83227;">-$${state.toFixed(2)}</strong></div>` : ""}
          <div class="statement-row canceled"><div><strong>Net Take-Home Pay</strong><div class="small-note">Real money hitting your checking account</div></div><strong style="color:#24553a; font-size:1.2rem;">$${net.toFixed(2)}</strong></div>
        </div>
      </div>

      <div class="panel" style="margin-bottom:0;">
        <span class="eyebrow dark">CFO Audit ${idx + 1} of ${QUIZ.length}</span>
        <h3>${q.q}</h3>
        <div class="choice-grid">
          ${q.opts.map((o, i) => `<button class="choice-btn" data-opt="${i}">${o.text}</button>`).join("")}
        </div>
        <div class="small-note" style="font-weight:700; color:#b83227;">${feedback}</div>
      </div>
    `;

    body.querySelector("#tg-wage").addEventListener("input", (e) => { wage = Number(e.target.value); draw(); });
    body.querySelector("#tg-hours").addEventListener("input", (e) => { hours = Number(e.target.value); draw(); });
    body.querySelector("#tg-state-btn").addEventListener("click", () => { stateTaxOn = !stateTaxOn; draw(); });

    body.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const opt = q.opts[Number(btn.dataset.opt)];
        if (opt.ok) {
          correct += 1;
          feedback = "";
        } else {
          feedback = "Check the pay stub rows above! Remember Net Pay and FICA rules.";
        }
        if (idx + 1 < QUIZ.length) {
          idx += 1;
          draw();
        } else {
          done = true;
          const pct = Math.round((correct / QUIZ.length) * 100);
          const rank = getRank(pct);
          onComplete("gabe", 200, correct * 125 + 50, rank);
          draw();
        }
      });
    });
  }

  reset();
}
