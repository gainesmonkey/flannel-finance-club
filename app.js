import { CREW } from "./characters.js";
import { mountMission } from "./missions.js";
import { ADULT_LABS, mountAdultLab } from "./adults.js";
import { DAILY_CHALLENGES, LOCKER_ITEMS, getDailyChallenge, getTodayDateKey, getYesterdayDateKey } from "./daily.js";
import { initCertificateStudio } from "./gift-cert.js";

// Live $29 Founding Family Pass checkout (hosted in GHL on join.flannelfinanceclub.com)
const STRIPE_CHECKOUT_URL = "https://join.flannelfinanceclub.com/founding-family";
const REF_STORAGE_KEY = "ffc_ref";
const AM_ID_STORAGE_KEY = "ffc_am_id";
// Optional GHL webhook URL for parent-only lead capture (default null, ready to drop in anytime)
window.FFC_GHL_WEBHOOK_URL = window.FFC_GHL_WEBHOOK_URL ?? "https://services.leadconnectorhq.com/hooks/7U7d7pzAlhgPutDgbmiU/webhook-trigger/LQAuVnt6cvtUVvRVjtIL";
const VALID_CODES = new Set(["NEWYEAR2027", "MONTEY2026", "CHRISTMAS2026"]);
const STORAGE_KEY = "flannel_finance_club_v2";
const LEGACY_STORAGE_KEY = "flannel_finance_club_v1";

const PORTAL_META = {
  kids: {
    label: "Kids Clubhouse (Ages 6 to 11)",
    navLabel: "6 Kids Missions",
    eyebrow: "Kids Clubhouse | Ages 6 to 11",
    heroTitle: "Play real money games with 6 flannel-wearing monkeys.",
    heroDesc:
      "Bright, zero-jargon money adventures built for ages 6 to 11. Zap sneaky monthly traps with Montey, fill Mina's 3 glass jars, grow Ollie's Magic Banana Grove, and run Chico's Lemonade & Cocoa Stand.",
    freeCta: "Play Mission 1 Free (Sneaky Coin Patrol)",
    spotlightSub: "Sneaky Coin Patrol Host (Ages 6 to 11)",
    progressHeading: "Kids Clubhouse Progress (Ages 6 to 11)",
    progressSub: "Complete all 6 kid-friendly missions to earn all 6 Flannel Badges, S-Rank Medals, and Banana Coins.",
    missionsEyebrow: "Kids Clubhouse | Ages 6 to 11",
    missionsHeading: "Choose a Kids Mission",
    missionsSub: "Mission 1 (Montey's Sneaky Coin Patrol) is 100% free and endlessly replayable! Unlock all 6 Kids missions, 6 Teens missions, and 4 Parent Labs with one $29 Family Pass.",
    totalBadges: 6
  },
  teens: {
    label: "Teens Lounge (Ages 12 to 17)",
    navLabel: "6 Teens Missions",
    eyebrow: "Teens Lounge | Ages 12 to 17",
    heroTitle: "Real money smarts for kids, teens, and the parents paying the bills.",
    heroDesc:
      "Street-smart, replayable financial arcade for ages 12 to 17. Race a 60-second Bank Statement Takedown, survive 50/30/20 surprise bills, crush a 5-day Side Hustle Sim, and dodge 24% APR & 72-month car traps.",
    freeCta: "Play Mission 1 Free (60-Sec Statement Takedown)",
    spotlightSub: "60-Second Bank Statement Takedown Host",
    progressHeading: "Teens Lounge Arcade Progress (Ages 12 to 17)",
    progressSub: "Beat randomized missions to log high scores, earn S/A/B Rank Medals, and stack Banana Coins.",
    missionsEyebrow: "Teens Lounge | Ages 12 to 17",
    missionsHeading: "Choose a Teens Arcade Mission",
    missionsSub: "Mission 1 (Montey's 60-Second Bank Statement Takedown) is free with randomized statements every run! Unlock all 12 kid/teen missions plus 4 After Hours Adult Labs for $29 once.",
    totalBadges: 6
  },
  adults: {
    label: "After Hours: Adults Only",
    navLabel: "4 Parent Labs",
    eyebrow: "After Hours: Parents Lounge (Included Free in the $29 Family Pass)",
    heroTitle: "Real household money labs without the Wall Street suits.",
    heroDesc:
      "Built for Mom and Dad after bedtime. Audit sneaky subscriptions for a printable Weekend Cancel Hitlist, test Coast-FIRE & 529 plans, run Debt Avalanche vs. Snowball math, and grab honest Kid Money Scripts.",
    freeCta: "Open Free Household Leak Audit Lab",
    spotlightSub: "After Hours Host & Weekend Cancel Hitlist Guide",
    progressHeading: "After Hours: Parents Lounge Progress",
    progressSub: "4 genuine household money labs included free inside the same $29 Founding Family Pass.",
    missionsEyebrow: "After Hours: Adults Only",
    missionsHeading: "Parents Money Labs",
    missionsSub: "Lab 1 (The Household Leak & Lifestyle Creep Audit) is 100% free to run right now. Unlock all 4 Adult Labs plus all Kids and Teens missions with one $29 Founding Family Pass.",
    totalBadges: 4
  }
};

function makeDefaultState() {
  return {
    portal: "teens",
    coins: 0,
    unlocked: false,
    completed: {
      kids: [],
      teens: [],
      adults: []
    },
    bestScores: {},
    bestRanks: {},
    dailyStreak: 0,
    lastDailyDate: "",
    dailySolved: {},
    ownedLocker: ["title-plaid-rookie"],
    equippedLocker: "title-plaid-rookie"
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      const base = makeDefaultState();
      return {
        ...base,
        portal: ["kids", "teens", "adults"].includes(p.portal) ? p.portal : "teens",
        coins: Number(p.coins) || 0,
        unlocked: Boolean(p.unlocked),
        completed: {
          kids: Array.isArray(p.completed?.kids) ? p.completed.kids : [],
          teens: Array.isArray(p.completed?.teens) ? p.completed.teens : [],
          adults: Array.isArray(p.completed?.adults) ? p.completed.adults : []
        },
        bestScores: p.bestScores && typeof p.bestScores === "object" ? p.bestScores : {},
        bestRanks: p.bestRanks && typeof p.bestRanks === "object" ? p.bestRanks : {},
        dailyStreak: Number(p.dailyStreak) || 0,
        lastDailyDate: typeof p.lastDailyDate === "string" ? p.lastDailyDate : "",
        dailySolved: p.dailySolved && typeof p.dailySolved === "object" ? p.dailySolved : {},
        ownedLocker: Array.isArray(p.ownedLocker) && p.ownedLocker.length ? p.ownedLocker : ["title-plaid-rookie"],
        equippedLocker: typeof p.equippedLocker === "string" ? p.equippedLocker : "title-plaid-rookie"
      };
    }

    // Migrate v1 state gracefully if present
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      const migrated = makeDefaultState();
      migrated.coins = Number(legacy.coins) || 0;
      migrated.unlocked = Boolean(legacy.unlocked);
      if (Array.isArray(legacy.completedMissions)) {
        migrated.completed.teens = [...legacy.completedMissions];
      }
      return migrated;
    }
    return makeDefaultState();
  } catch {
    return makeDefaultState();
  }
}

let state = loadState();
let activeStageCleanup = null;

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function cleanupStage() {
  if (typeof activeStageCleanup === "function") {
    activeStageCleanup();
    activeStageCleanup = null;
  }
}

function rankBetter(a, b) {
  const order = { S: 3, A: 2, B: 1 };
  return (order[a] || 0) >= (order[b] || 0) ? a : b;
}

function captureCreatorRef() {
  try {
    const params = new URLSearchParams(window.location.search);
    const ref = (params.get("ref") || "").trim();
    if (ref) {
      localStorage.setItem(REF_STORAGE_KEY, ref);
    }
    const amId = (params.get("am_id") || "").trim();
    if (amId) {
      localStorage.setItem(AM_ID_STORAGE_KEY, amId);
    }
  } catch {}
}

function getStoredRef() {
  try {
    return (localStorage.getItem(REF_STORAGE_KEY) || "").trim();
  } catch {
    return "";
  }
}

function getStoredAmId() {
  try {
    return (localStorage.getItem(AM_ID_STORAGE_KEY) || "").trim();
  } catch {
    return "";
  }
}

function getCheckoutUrl(baseUrl = STRIPE_CHECKOUT_URL) {
  const ref = getStoredRef();
  const amId = getStoredAmId();
  if (!ref && !amId) return baseUrl;
  try {
    const u = new URL(baseUrl, window.location.origin);
    if (amId && !u.searchParams.has("am_id")) {
      u.searchParams.set("am_id", amId);
    }
    if (ref && !u.searchParams.has("ref")) {
      u.searchParams.set("ref", ref);
    }
    return u.toString();
  } catch {
    const qp = [];
    if (amId && !baseUrl.includes("am_id=")) qp.push(`am_id=${encodeURIComponent(amId)}`);
    if (ref && !baseUrl.includes("ref=")) qp.push(`ref=${encodeURIComponent(ref)}`);
    if (!qp.length) return baseUrl;
    const sep = baseUrl.includes("?") ? "&" : "?";
    return `${baseUrl}${sep}${qp.join("&")}`;
  }
}

function syncOutboundCheckoutLinks() {
  const ref = getStoredRef();
  const amId = getStoredAmId();
  if (!ref && !amId) return;
  document.querySelectorAll('a[href*="join.flannelfinanceclub.com/founding-family"]').forEach((a) => {
    const rawHref = a.getAttribute("href") || "";
    const nextHref = getCheckoutUrl(rawHref);
    if (nextHref !== rawHref) {
      a.setAttribute("href", nextHref);
    }
  });
}

// Auto-unlock when returning from Stripe checkout (?access=founding2026)
function checkUrlUnlock() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("access") === "founding2026") {
    state.unlocked = true;
    saveState();
    renderAll();
    switchView("certificate");
  }
}

function switchView(viewName) {
  cleanupStage();
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));

  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.add("active");

  const navBtn = document.querySelector(`.nav-btn[data-nav="${viewName}"]`);
  if (navBtn) navBtn.classList.add("active");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setPortal(portal) {
  if (!["kids", "teens", "adults"].includes(portal)) return;
  cleanupStage();
  state.portal = portal;
  saveState();
  document.body.dataset.portal = portal;

  const stage = document.getElementById("mission-stage");
  const selector = document.getElementById("mission-selector-grid");
  if (stage) stage.classList.add("hidden");
  if (selector) selector.classList.remove("hidden");

  renderAll();
}

function openUnlockModal() {
  document.getElementById("unlock-modal").classList.remove("hidden");
  document.getElementById("code-feedback").textContent = "";
}

function closeUnlockModal() {
  document.getElementById("unlock-modal").classList.add("hidden");
}

function renderPortalChrome() {
  const portal = state.portal;
  const meta = PORTAL_META[portal];
  document.body.dataset.portal = portal;

  document.querySelectorAll("[data-portal]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.portal === portal);
  });

  document.getElementById("nav-missions-btn").textContent = meta.navLabel;
  document.getElementById("hero-eyebrow").textContent = meta.eyebrow;
  document.getElementById("hero-title").textContent = meta.heroTitle;
  document.getElementById("hero-desc").textContent = meta.heroDesc;
  document.getElementById("hero-play-free-btn").textContent = meta.freeCta;
  document.getElementById("hero-spotlight-sub").textContent = meta.spotlightSub;

  document.getElementById("home-progress-heading").textContent = meta.progressHeading;
  document.getElementById("home-progress-sub").textContent = meta.progressSub;

  document.getElementById("missions-eyebrow").textContent = meta.missionsEyebrow;
  document.getElementById("missions-heading").textContent = meta.missionsHeading;
  document.getElementById("missions-sub").textContent = meta.missionsSub;

  const isAdults = portal === "adults";
  document.getElementById("adults-bedtime-banner").classList.toggle("hidden", !isAdults);
  document.getElementById("missions-adults-banner").classList.toggle("hidden", !isAdults);
  const adultsLeadCard = document.getElementById("adults-lead-card");
  if (adultsLeadCard) adultsLeadCard.classList.toggle("hidden", !isAdults);
}

function renderTopStats() {
  const portal = state.portal;
  const meta = PORTAL_META[portal];
  const completedList = state.completed[portal] || [];

  document.getElementById("coin-count").textContent = state.coins;
  document.getElementById("locker-coin-balance").textContent = state.coins;
  document.getElementById("streak-count").textContent = state.dailyStreak;
  document.getElementById("badge-count").textContent = completedList.length;
  document.getElementById("badge-total").textContent = meta.totalBadges;

  const equipped = LOCKER_ITEMS.find((i) => i.id === state.equippedLocker) || LOCKER_ITEMS[0];
  document.getElementById("equipped-title-pill").textContent = `${equipped.name} | ${equipped.badge}`;

  document.body.classList.toggle("member-unlocked", Boolean(state.unlocked));

  const passBtn = document.getElementById("pass-status-btn");
  if (state.unlocked) {
    passBtn.textContent = "Founding Family Active";
    passBtn.classList.add("unlocked");
  } else {
    passBtn.textContent = "Founding Pass ($29)";
    passBtn.classList.remove("unlocked");
  }

  const count = completedList.length;
  const total = meta.totalBadges;
  document.getElementById("home-progress-text").textContent = `${count} of ${total} ${portal === "adults" ? "Labs" : "Badges"} Earned`;
  document.getElementById("home-progress-bar").style.width = `${Math.round((count / total) * 100)}%`;
}

function renderDailyChallenge() {
  const panel = document.getElementById("daily-challenge-panel");
  const portal = state.portal;
  const { dateKey, challenge } = getDailyChallenge(portal);
  const solvedKey = `${dateKey}-${portal}`;
  const isSolved = Boolean(state.dailySolved[solvedKey]);
  const hostCrew = CREW.find((c) => c.name === challenge.host) || CREW[0];

  panel.innerHTML = `
    <div class="daily-head">
      <div class="daily-host-wrap">
        <img src="${hostCrew.image}" alt="${hostCrew.name}" class="daily-avatar" />
        <div>
          <span class="eyebrow dark">Daily Flannel Money Challenge | ${dateKey} | ${PORTAL_META[portal].label}</span>
          <h2 style="margin:2px 0 0;">${hostCrew.name}'s Daily Brain Spark (+50 Coins)</h2>
        </div>
      </div>
      <div class="daily-streak-box">
        <span>Daily Streak</span>
        <strong>${state.dailyStreak} ${state.dailyStreak === 1 ? "Day" : "Days"}</strong>
      </div>
    </div>

    <p class="daily-question">${challenge.question}</p>

    ${
      isSolved
        ? `
          <div class="daily-solved-box">
            <strong>Cleared for Today!</strong> You claimed +50 Banana Coins for the ${PORTAL_META[portal].label} Daily Challenge. Switch portals for another daily puzzle or come back tomorrow to grow your streak!
          </div>
        `
        : `
          <div class="choice-grid">
            ${challenge.options
              .map(
                (opt, i) => `
              <button class="choice-btn" data-daily-opt="${i}">${opt.text}</button>
            `
              )
              .join("")}
          </div>
          <div id="daily-feedback" class="small-note" style="font-weight:700;"></div>
        `
    }
  `;

  if (!isSolved) {
    panel.querySelectorAll("[data-daily-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const opt = challenge.options[Number(btn.dataset.dailyOpt)];
        const fb = panel.querySelector("#daily-feedback");
        if (opt.ok) {
          state.dailySolved[solvedKey] = true;
          state.coins += 50;
          const today = getTodayDateKey();
          const yesterday = getYesterdayDateKey();
          if (state.lastDailyDate !== today) {
            state.dailyStreak = state.lastDailyDate === yesterday ? state.dailyStreak + 1 : 1;
            state.lastDailyDate = today;
          }
          saveState();
          renderTopStats();
          renderLocker();
          renderDailyChallenge();
        } else {
          fb.style.color = "#b83227";
          fb.textContent = opt.tip;
        }
      });
    });
  }
}

function renderHomeCrewStrip() {
  const strip = document.getElementById("home-crew-strip");
  const portal = state.portal;

  if (portal === "adults") {
    strip.classList.add("adults-strip");
    strip.innerHTML = ADULT_LABS.map((lab) => {
      const done = (state.completed.adults || []).includes(`adult-${lab.id}`);
      const canPlay = lab.freeLab || state.unlocked;
      return `
        <button class="mini-crew-card ${done ? "completed" : ""}" data-launch-lab="${lab.id}">
          <img src="assets/characters/${lab.hostId}.jpg" alt="${lab.hostName}" />
          <strong>${lab.title}</strong>
          <span>Hosted by ${lab.hostName}</span>
          <div class="mini-status">${done ? "Lab Logged" : lab.freeLab ? "FREE Preview Lab" : canPlay ? "Ready to Run" : "Founding Pass"}</div>
        </button>
      `;
    }).join("");
    return;
  }

  strip.classList.remove("adults-strip");
  strip.innerHTML = CREW.map((c) => {
    const done = (state.completed[portal] || []).includes(c.id);
    const rank = state.bestRanks[`${portal}-${c.id}`];
    const pData = c.portals[portal] || c.portals.teens;
    return `
      <button class="mini-crew-card ${done ? "completed" : ""}" data-launch-mission="${c.id}">
        <img src="${c.image}" alt="${c.name}" />
        <strong>${c.name} ${rank ? `<span class="inline-rank rank-${rank.toLowerCase()}">${rank}</span>` : ""}</strong>
        <span>${pData.missionTitle.replace(`${c.name}'s `, "")}</span>
        <div class="mini-status">${done ? "Badge Earned" : c.freeMission ? "Free Mission" : state.unlocked ? "Ready to Play" : "Founding Pass"}</div>
      </button>
    `;
  }).join("");
}

function renderLocker() {
  const grid = document.getElementById("locker-grid");
  grid.innerHTML = LOCKER_ITEMS.map((item) => {
    const owned = state.ownedLocker.includes(item.id);
    const equipped = state.equippedLocker === item.id;
    const canAfford = state.coins >= item.cost;
    return `
      <article class="locker-card ${equipped ? "equipped" : owned ? "owned" : ""}">
        <div class="locker-top">
          <span class="mission-badge-tag ${equipped ? "done" : ""}">${equipped ? "Equipped" : item.badge}</span>
          <strong class="locker-cost">${item.cost === 0 ? "Starter" : `${item.cost} Coins`}</strong>
        </div>
        <h3 style="margin:6px 0 4px;">${item.name}</h3>
        <p class="small-note" style="margin:0 0 12px; flex:1;">${item.desc}</p>
        ${
          equipped
            ? `<button class="btn btn-secondary btn-block" disabled>Active Clubhouse Title</button>`
            : owned
            ? `<button class="btn btn-primary btn-block" data-equip-locker="${item.id}">Equip Title</button>`
            : `<button class="btn ${canAfford ? "btn-primary" : "btn-ghost"} btn-block" data-buy-locker="${item.id}" ${canAfford ? "" : "disabled"}>
                ${canAfford ? `Unlock (${item.cost} Coins)` : `Need ${item.cost - state.coins} More Coins`}
              </button>`
        }
      </article>
    `;
  }).join("");

  grid.querySelectorAll("[data-buy-locker]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = LOCKER_ITEMS.find((i) => i.id === btn.dataset.buyLocker);
      if (!item || state.coins < item.cost || state.ownedLocker.includes(item.id)) return;
      state.coins -= item.cost;
      state.ownedLocker.push(item.id);
      state.equippedLocker = item.id;
      saveState();
      renderTopStats();
      renderLocker();
    });
  });

  grid.querySelectorAll("[data-equip-locker]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!state.ownedLocker.includes(btn.dataset.equipLocker)) return;
      state.equippedLocker = btn.dataset.equipLocker;
      saveState();
      renderTopStats();
      renderLocker();
    });
  });
}

function renderCrewCards() {
  const grid = document.getElementById("crew-cards-grid");
  grid.innerHTML = CREW.map((c) => `
    <div class="flip-card" data-card="${c.id}">
      <div class="flip-card-inner">
        <div class="flip-face flip-front">
          <div class="crew-photo-wrap">
            <img src="${c.image}" alt="${c.name} the ${c.species}" />
            <span class="flannel-chip">${c.flannel}</span>
          </div>
          <div class="crew-meta">
            <h2>${c.name}</h2>
            <div class="crew-species">${c.species} | ${c.role}</div>
            <p class="crew-catchphrase">"${c.catchphrase}"</p>
            <div class="origin-box">
              <strong>How They Ended Up in Flannel:</strong>
              <p>${c.originStory}</p>
            </div>
          </div>
          <div class="crew-card-actions">
            <button class="btn btn-ghost" data-flip="${c.id}">Flip: Wildlife &amp; Skills</button>
            <button class="btn btn-primary" data-launch-mission="${c.id}">Play Mission</button>
          </div>
        </div>

        <div class="flip-face flip-back">
          <span class="eyebrow dark">Real Wildlife Field Guide</span>
          <h2 style="margin-bottom:2px;">${c.species}</h2>
          <div class="small-note" style="font-style:italic; margin-bottom:8px;">${c.scientific}</div>
          <ul class="wildlife-facts">
            <li><strong>Habitat:</strong> ${c.wildlife.habitat}</li>
            <li><strong>Diet:</strong> ${c.wildlife.diet}</li>
            <li><strong>Wild Superpower:</strong> ${c.wildlife.wildTrait}</li>
            <li><strong>Kids (6 to 11):</strong> ${c.portals.kids.superpowerDesc}</li>
            <li><strong>Teens (12 to 17):</strong> ${c.portals.teens.superpowerDesc}</li>
            <li><strong>After Hours Adults:</strong> ${c.portals.adults.superpowerDesc}</li>
          </ul>
          <div class="crew-card-actions">
            <button class="btn btn-secondary" data-flip="${c.id}">Back to Origin Story</button>
          </div>
        </div>
      </div>
    </div>
  `).join("");

  grid.querySelectorAll("[data-flip]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = grid.querySelector(`[data-card="${btn.dataset.flip}"]`);
      card.classList.toggle("flipped");
    });
  });
}

function renderMissionSelector() {
  const grid = document.getElementById("mission-selector-grid");
  const portal = state.portal;

  if (portal === "adults") {
    grid.classList.add("adults-lab-grid");
    grid.innerHTML = ADULT_LABS.map((lab, idx) => {
      const done = (state.completed.adults || []).includes(`adult-${lab.id}`);
      const canPlay = lab.freeLab || state.unlocked;
      return `
        <article class="mission-tile ${done ? "completed" : ""}">
          <div class="mission-tile-head">
            <img src="assets/characters/${lab.hostId}.jpg" alt="${lab.hostName}" />
            <div>
              <span class="mission-badge-tag ${done ? "done" : canPlay ? "" : "locked"}">
                ${done ? "Lab Completed" : lab.freeLab ? "FREE Parent Lab #1" : canPlay ? `Lab ${idx + 1} Ready` : `Lab ${idx + 1} | Founding Pass`}
              </span>
              <h3 style="margin: 4px 0 0;">${lab.title}</h3>
            </div>
          </div>
          <p class="small-note" style="margin:0; flex:1;">Hosted by <strong>${lab.hostName}</strong>. ${lab.summary}</p>
          <button class="btn ${canPlay ? "btn-primary" : "btn-ghost"} btn-block" data-launch-lab="${lab.id}">
            ${done ? "Open Lab Again" : canPlay ? "Launch Adult Lab" : "Unlock with Founding Pass ($29)"}
          </button>
        </article>
      `;
    }).join("");
    return;
  }

  grid.classList.remove("adults-lab-grid");
  grid.innerHTML = CREW.map((c, idx) => {
    const done = (state.completed[portal] || []).includes(c.id);
    const canPlay = c.freeMission || state.unlocked;
    const pData = c.portals[portal] || c.portals.teens;
    const scoreKey = `${portal}-${c.id}`;
    const best = state.bestScores[scoreKey] || 0;
    const rank = state.bestRanks[scoreKey] || "";
    return `
      <article class="mission-tile ${done ? "completed" : ""}">
        <div class="mission-tile-head">
          <img src="${c.image}" alt="${c.name}" />
          <div>
            <span class="mission-badge-tag ${done ? "done" : canPlay ? "" : "locked"}">
              ${done ? `Rank ${rank || "A"} | Best ${best}` : c.freeMission ? "FREE Replayable Mission" : canPlay ? `Mission ${idx + 1} Ready` : `Mission ${idx + 1} | Founding Pass`}
            </span>
            <h3 style="margin: 4px 0 0;">${pData.missionTitle}</h3>
          </div>
        </div>
        <p class="small-note" style="margin:0; flex:1;">Hosted by <strong>${c.name}</strong> (${c.species}). ${pData.superpowerDesc}</p>
        <button class="btn ${canPlay ? "btn-primary" : "btn-ghost"} btn-block" data-launch-mission="${c.id}">
          ${done ? "Play New Randomized Run" : canPlay ? "Start Mission" : "Unlock with Founding Pass"}
        </button>
      </article>
    `;
  }).join("");
}

function renderParentsPrompts() {
  const grid = document.getElementById("parent-prompts-grid");
  grid.innerHTML = CREW.map((c, idx) => `
    <article class="parent-card">
      <span class="eyebrow dark">Crew #${idx + 1} | ${c.name} (${c.species})</span>
      <h3>${c.superpowerTitle}</h3>
      <p class="small-note" style="margin:0 0 8px;"><strong>Kids (6 to 11):</strong> ${c.portals.kids.dinnerPrompt}</p>
      <p class="small-note" style="margin:0;"><strong>Teens (12 to 17):</strong> ${c.portals.teens.dinnerPrompt}</p>
    </article>
  `).join("");
}

function launchMission(missionId) {
  const crew = CREW.find((c) => c.id === missionId);
  if (!crew) return;
  if (state.portal === "adults") {
    setPortal("teens");
  }
  if (!crew.freeMission && !state.unlocked) {
    openUnlockModal();
    return;
  }

  switchView("missions");
  const selector = document.getElementById("mission-selector-grid");
  const stage = document.getElementById("mission-stage");
  selector.classList.add("hidden");

  const portal = state.portal;
  const scoreKey = `${portal}-${missionId}`;
  const prevBest = state.bestScores[scoreKey] || 0;

  activeStageCleanup = mountMission(stage, missionId, portal, {
    bestScore: prevBest,
    onComplete: (id, coins, score = 100, rank = "A") => {
      const list = state.completed[portal] || [];
      const firstClear = !list.includes(id);
      if (firstClear) {
        list.push(id);
        state.completed[portal] = list;
        state.coins += coins;
      } else {
        // Replay bonus coins!
        state.coins += Math.round(coins * 0.25);
      }
      const key = `${portal}-${id}`;
      state.bestScores[key] = Math.max(state.bestScores[key] || 0, score);
      state.bestRanks[key] = state.bestRanks[key] ? rankBetter(rank, state.bestRanks[key]) : rank;
      saveState();
      renderTopStats();
      renderHomeCrewStrip();
      renderMissionSelector();
      renderLocker();
    },
    onBack: () => {
      cleanupStage();
      stage.classList.add("hidden");
      selector.classList.remove("hidden");
    }
  });
}

function launchAdultLab(labId) {
  const lab = ADULT_LABS.find((l) => l.id === labId);
  if (!lab) return;
  if (!lab.freeLab && !state.unlocked) {
    openUnlockModal();
    return;
  }

  if (state.portal !== "adults") {
    state.portal = "adults";
    saveState();
    renderPortalChrome();
  }

  switchView("missions");
  const selector = document.getElementById("mission-selector-grid");
  const stage = document.getElementById("mission-stage");
  selector.classList.add("hidden");

  mountAdultLab(stage, labId, {
    onComplete: (keyId, coins) => {
      if (!state.completed.adults.includes(keyId)) {
        state.completed.adults.push(keyId);
        state.coins += coins;
        saveState();
        renderTopStats();
        renderHomeCrewStrip();
        renderMissionSelector();
        renderLocker();
      }
    },
    onBack: () => {
      stage.classList.add("hidden");
      selector.classList.remove("hidden");
    }
  });
}

function renderAll() {
  renderPortalChrome();
  renderTopStats();
  renderDailyChallenge();
  renderHomeCrewStrip();
  renderLocker();
  renderCrewCards();
  renderMissionSelector();
  renderParentsPrompts();
}

function bindEvents() {
  document.addEventListener("click", (e) => {
    const openPortalBtn = e.target.closest("[data-open-portal]");
    if (openPortalBtn) {
      setPortal(openPortalBtn.dataset.openPortal);
      if (openPortalBtn.dataset.openView) {
        cleanupStage();
        document.getElementById("mission-stage").classList.add("hidden");
        document.getElementById("mission-selector-grid").classList.remove("hidden");
        switchView(openPortalBtn.dataset.openView);
        return;
      }
    }

    const portalBtn = e.target.closest("button[data-portal]");
    if (portalBtn) {
      setPortal(portalBtn.dataset.portal);
      if (
        !portalBtn.hasAttribute("data-nav") &&
        !portalBtn.hasAttribute("data-launch-mission") &&
        !portalBtn.hasAttribute("data-launch-lab")
      ) {
        return;
      }
    }

    const navBtn = e.target.closest("[data-nav]");
    if (navBtn) {
      cleanupStage();
      document.getElementById("mission-stage").classList.add("hidden");
      document.getElementById("mission-selector-grid").classList.remove("hidden");
      switchView(navBtn.dataset.nav);
      return;
    }

    const missionBtn = e.target.closest("[data-launch-mission]");
    if (missionBtn) {
      launchMission(missionBtn.dataset.launchMission);
      return;
    }

    const labBtn = e.target.closest("[data-launch-lab]");
    if (labBtn) {
      launchAdultLab(labBtn.dataset.launchLab);
    }
  });

  document.getElementById("hero-play-free-btn").addEventListener("click", () => {
    if (state.portal === "adults") {
      launchAdultLab("leak-audit");
    } else {
      launchMission("montey");
    }
  });

  document.getElementById("jump-after-hours-btn").addEventListener("click", () => {
    setPortal("adults");
    switchView("missions");
  });

  document.getElementById("coin-locker-jump").addEventListener("click", () => {
    switchView("home");
    setTimeout(() => {
      const el = document.getElementById("locker-section");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  });

  document.getElementById("pass-status-btn").addEventListener("click", openUnlockModal);
  document.getElementById("hero-buy-btn").addEventListener("click", openUnlockModal);
  document.getElementById("offer-buy-btn").addEventListener("click", openUnlockModal);
  document.getElementById("open-code-modal-btn").addEventListener("click", openUnlockModal);
  document.getElementById("close-modal-btn").addEventListener("click", closeUnlockModal);

  document.getElementById("modal-stripe-btn").addEventListener("click", () => {
    if (STRIPE_CHECKOUT_URL && !STRIPE_CHECKOUT_URL.includes("#founding-checkout")) {
      window.location.href = getCheckoutUrl(STRIPE_CHECKOUT_URL);
    } else {
      const fb = document.getElementById("code-feedback");
      fb.style.color = "#24553a";
      fb.textContent = "Checkout is being configured. Please check back in a moment.";
    }
  });

  document.getElementById("modal-redeem-btn").addEventListener("click", () => {
    const input = document.getElementById("founding-code-input");
    const code = input.value.trim().toUpperCase();
    const fb = document.getElementById("code-feedback");
    if (VALID_CODES.has(code)) {
      state.unlocked = true;
      saveState();
      renderAll();
      window.dispatchEvent(new CustomEvent("ffc:unlock-change"));
      fb.style.color = "#24553a";
      fb.textContent = "Founding Family Pass unlocked! Welcome to all 3 Clubhouse portals.";
      setTimeout(closeUnlockModal, 800);
    } else {
      fb.style.color = "#b83227";
      fb.textContent = "Code not recognized. Check your Founding Family confirmation email or gift certificate.";
    }
  });

  document.getElementById("reset-progress-btn").addEventListener("click", () => {
    cleanupStage();
    state = makeDefaultState();
    saveState();
    renderAll();
    switchView("home");
  });
}

const DINNER_TABLE_PROMPTS = [
  {
    tier: "Ages 6 to 9: Curious Coin Explorers",
    prompts: [
      "If you found $10 on the sidewalk, how much would you Save, Spend, and Give, and why?",
      "What is something we bought this week that was a Need, and something that was a Want?",
      "Why do you think the same box of cereal costs more at one store than another?",
      "If you could open a mini-business in our driveway this weekend, what would you sell?",
      "Would you rather have 1 marshmallow right now or 3 marshmallows after dinner? How is that like saving?",
      "When we tap a card at the store, where does that money actually come from?",
      "What is one big thing you'd love to save up for over the next two months?"
    ]
  },
  {
    tier: "Ages 10 to 13: Smart Spenders & Builders",
    prompts: [
      "What's the sneakiest ad or in-game purchase you saw this week, and how did it try to hook you?",
      "If you got $100 for your birthday, what's one purchase you'd still love a year from now?",
      "Why do free apps and games ask for a monthly subscription after a 7-day trial?",
      "How many hours of chores or yard work would it take to buy your favorite pair of shoes?",
      "If two friends split the cost of a $40 pizza and game night, what's the fairest way to budget it?",
      "What's the difference between looking rich with brand-name stuff and actually having money saved?",
      "If you had to plan our family's $60 Friday night dinner, how would you stretch every dollar?"
    ]
  },
  {
    tier: "Ages 14 to 17: Future-Ready Teens",
    prompts: [
      "If you invested $100 a month starting at 16 instead of 26, why does that 10-year head start matter so much?",
      "Would you rather buy a $6,000 reliable used car in cash or finance a $20,000 car for 72 months? Let's run the math.",
      "What's one skill you have right now that someone in our neighborhood would gladly pay $25/hour for?",
      "When you get your first paycheck, why is your take-home pay smaller than your hourly rate times hours worked?",
      "How does a 24% APR credit card turn a $500 impulse buy into a much bigger bill if you only pay the minimum?",
      "What's one financial habit you want to lock in before you move out on your own?"
    ]
  }
];

function initAdultsLeadCapture() {
  const form = document.getElementById("adults-lead-form");
  const emailInput = document.getElementById("parent-lead-email");
  const ageConfirmInput = document.getElementById("adults-lead-age-confirm");
  const feedbackEl = document.getElementById("adults-lead-feedback");
  const revealed = document.getElementById("adults-prompts-revealed");
  const preview = document.getElementById("adults-prompts-preview");
  const printSheet = document.getElementById("print-prompts-sheet");
  const reprintBtn = document.getElementById("reprint-prompts-btn");
  if (!form || !revealed || !preview || !printSheet) return;

  let promptCounter = 1;
  const tieredHtml = DINNER_TABLE_PROMPTS.map((group) => {
    const startNum = promptCounter;
    promptCounter += group.prompts.length;
    return `
      <div class="prompts-tier-box">
        <h4>${group.tier}</h4>
        <ol start="${startNum}">
          ${group.prompts.map((q) => `<li>${q}</li>`).join("")}
        </ol>
      </div>
    `;
  }).join("");

  let printCounter = 1;
  const printColsHtml = DINNER_TABLE_PROMPTS.map((group) => {
    const startNum = printCounter;
    printCounter += group.prompts.length;
    return `
      <div class="print-prompts-col">
        <h2>${group.tier}</h2>
        <ol start="${startNum}">
          ${group.prompts.map((q) => `<li>${q}</li>`).join("")}
        </ol>
      </div>
    `;
  }).join("");

  preview.innerHTML = tieredHtml;
  printSheet.innerHTML = `
    <div class="print-prompts-header">
      <h1>Flannel Finance Club&trade;: 20 Dinner-Table Money Prompts (Ages 6 to 17)</h1>
      <span>flannelfinanceclub.com &bull; Parents Lounge Free Printable</span>
    </div>
    <div class="print-prompts-cols">${printColsHtml}</div>
    <div class="print-prompts-footer">Underneath the Suits, We're All Monkeys. We Just Prefer Flannel. &copy; 2026 Gaines Capital LLC. 100% COPPA-Safe Family Edition.</div>
  `;

  function openPromptsPrintView() {
    document.body.classList.add("printing-prompts");
    const cleanup = () => document.body.classList.remove("printing-prompts");
    window.addEventListener("afterprint", cleanup, { once: true });
    setTimeout(() => {
      window.print();
      setTimeout(cleanup, 1500);
    }, 60);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = (emailInput?.value || "").trim();
    const adultChecked = Boolean(ageConfirmInput?.checked);
    if (!adultChecked) {
      if (feedbackEl) {
        feedbackEl.textContent = "Please confirm you are a parent or legal guardian (18+) to continue.";
      }
      if (ageConfirmInput) ageConfirmInput.focus();
      return;
    }
    if (email && emailInput && !emailInput.checkValidity()) {
      if (feedbackEl) {
        feedbackEl.textContent = "Please enter a valid parent email address, or leave the email field blank.";
      }
      emailInput.focus();
      return;
    }
    if (feedbackEl) feedbackEl.textContent = "";

    const webhookUrl = window.FFC_GHL_WEBHOOK_URL;
    if (webhookUrl && email && adultChecked) {
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "ffc_parent_lead",
          email,
          adultConfirmed: true,
          tag: "ffc-parent-lead",
          ref: getStoredRef() || "",
          am_id: getStoredAmId() || ""
        })
      }).catch(() => {});
    }
    revealed.classList.remove("hidden");
    openPromptsPrintView();
  });

  if (reprintBtn) {
    reprintBtn.addEventListener("click", openPromptsPrintView);
  }
}

captureCreatorRef();
syncOutboundCheckoutLinks();
renderAll();
bindEvents();
initAdultsLeadCapture();
initCertificateStudio(() => Boolean(state.unlocked));
checkUrlUnlock();
window.dispatchEvent(new CustomEvent("ffc:unlock-change"));
