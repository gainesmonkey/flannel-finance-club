import { CREW } from "./characters.js";
import { mountMission } from "./missions.js";
import { initCertificateStudio } from "./gift-cert.js";

// Live $29 Founding Family Pass checkout (hosted in GHL on join.flannelfinanceclub.com)
const STRIPE_CHECKOUT_URL = "https://join.flannelfinanceclub.com/founding-family";
const VALID_CODES = new Set(["FLANNEL2026", "MONTEY2026", "CHRISTMAS2026"]);
const STORAGE_KEY = "flannel_finance_club_v1";

const defaultState = {
  coins: 0,
  completedMissions: [],
  unlocked: false
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw);
    return {
      coins: Number(parsed.coins) || 0,
      completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
      unlocked: Boolean(parsed.unlocked)
    };
  } catch {
    return { ...defaultState };
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Auto-unlock when returning from Stripe checkout (?access=founding2026)
function checkUrlUnlock() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("access") === "founding2026") {
    state.unlocked = true;
    saveState();
    switchView("certificate");
  }
}

function switchView(viewName) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));

  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.add("active");

  const navBtn = document.querySelector(`.nav-btn[data-nav="${viewName}"]`);
  if (navBtn) navBtn.classList.add("active");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openUnlockModal() {
  document.getElementById("unlock-modal").classList.remove("hidden");
  document.getElementById("code-feedback").textContent = "";
}

function closeUnlockModal() {
  document.getElementById("unlock-modal").classList.add("hidden");
}

function renderTopStats() {
  document.getElementById("coin-count").textContent = state.coins;
  document.getElementById("badge-count").textContent = state.completedMissions.length;

  const passBtn = document.getElementById("pass-status-btn");
  if (state.unlocked) {
    passBtn.textContent = "Founding Family Active";
    passBtn.classList.add("unlocked");
  } else {
    passBtn.textContent = "Founding Pass ($29)";
    passBtn.classList.remove("unlocked");
  }

  const count = state.completedMissions.length;
  document.getElementById("home-progress-text").textContent = `${count} of 6 Badges Earned`;
  document.getElementById("home-progress-bar").style.width = `${Math.round((count / 6) * 100)}%`;
}

function renderHomeCrewStrip() {
  const strip = document.getElementById("home-crew-strip");
  strip.innerHTML = CREW.map((c) => {
    const done = state.completedMissions.includes(c.id);
    return `
      <button class="mini-crew-card ${done ? "completed" : ""}" data-launch-mission="${c.id}">
        <img src="${c.image}" alt="${c.name}" />
        <strong>${c.name}</strong>
        <span>${c.species}</span>
        <div class="mini-status">${done ? "Badge Earned" : c.freeMission ? "Free Mission" : state.unlocked ? "Ready to Play" : "Founding Pass"}</div>
      </button>
    `;
  }).join("");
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
            <p class="crew-power"><strong>${c.superpowerTitle}:</strong> ${c.superpowerDesc}</p>
          </div>
          <div class="crew-card-actions">
            <button class="btn btn-ghost" data-flip="${c.id}">Flip Wildlife Card</button>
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
            <li><strong>Money Connection:</strong> ${c.wildlife.moneyLink}</li>
          </ul>
          <div class="crew-card-actions">
            <button class="btn btn-secondary" data-flip="${c.id}">Back to Portrait</button>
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
  grid.innerHTML = CREW.map((c, idx) => {
    const done = state.completedMissions.includes(c.id);
    const canPlay = c.freeMission || state.unlocked;
    return `
      <article class="mission-tile ${done ? "completed" : ""}">
        <div class="mission-tile-head">
          <img src="${c.image}" alt="${c.name}" />
          <div>
            <span class="mission-badge-tag ${done ? "done" : canPlay ? "" : "locked"}">
              ${done ? "Badge Earned" : canPlay ? `Mission ${idx + 1} Ready` : `Mission ${idx + 1} | Founding Pass`}
            </span>
            <h3 style="margin: 4px 0 0;">${c.missionTitle}</h3>
          </div>
        </div>
        <p class="small-note" style="margin:0; flex:1;">Hosted by <strong>${c.name}</strong> (${c.species}). ${c.superpowerDesc}</p>
        <button class="btn ${canPlay ? "btn-primary" : "btn-ghost"} btn-block" data-launch-mission="${c.id}">
          ${done ? "Replay Mission" : canPlay ? "Start Mission" : "Unlock with Founding Pass"}
        </button>
      </article>
    `;
  }).join("");
}

function renderParentsPrompts() {
  const grid = document.getElementById("parent-prompts-grid");
  grid.innerHTML = CREW.map((c, idx) => `
    <article class="parent-card">
      <span class="eyebrow dark">Mission ${idx + 1} | ${c.name}</span>
      <h3>${c.missionTitle}</h3>
      <p style="margin-bottom:0;">${c.dinnerPrompt}</p>
    </article>
  `).join("");
}

function launchMission(missionId) {
  const crew = CREW.find((c) => c.id === missionId);
  if (!crew) return;
  if (!crew.freeMission && !state.unlocked) {
    openUnlockModal();
    return;
  }

  switchView("missions");
  const selector = document.getElementById("mission-selector-grid");
  const stage = document.getElementById("mission-stage");
  selector.classList.add("hidden");

  mountMission(
    stage,
    missionId,
    (id, coins) => {
      if (!state.completedMissions.includes(id)) {
        state.completedMissions.push(id);
        state.coins += coins;
        saveState();
        renderAll();
      }
    },
    () => {
      stage.classList.add("hidden");
      selector.classList.remove("hidden");
    }
  );
}

function renderAll() {
  renderTopStats();
  renderHomeCrewStrip();
  renderCrewCards();
  renderMissionSelector();
  renderParentsPrompts();
}

function bindEvents() {
  document.addEventListener("click", (e) => {
    const navBtn = e.target.closest("[data-nav]");
    if (navBtn) {
      document.getElementById("mission-stage").classList.add("hidden");
      document.getElementById("mission-selector-grid").classList.remove("hidden");
      switchView(navBtn.dataset.nav);
      return;
    }

    const missionBtn = e.target.closest("[data-launch-mission]");
    if (missionBtn) {
      launchMission(missionBtn.dataset.launchMission);
    }
  });

  document.getElementById("pass-status-btn").addEventListener("click", openUnlockModal);
  document.getElementById("hero-buy-btn").addEventListener("click", openUnlockModal);
  document.getElementById("offer-buy-btn").addEventListener("click", openUnlockModal);
  document.getElementById("open-code-modal-btn").addEventListener("click", openUnlockModal);
  document.getElementById("close-modal-btn").addEventListener("click", closeUnlockModal);

  document.getElementById("modal-stripe-btn").addEventListener("click", () => {
    if (STRIPE_CHECKOUT_URL.includes("buy.stripe.com")) {
      window.open(STRIPE_CHECKOUT_URL, "_blank", "noopener");
    } else {
      const fb = document.getElementById("code-feedback");
      fb.style.color = "#24553a";
      fb.textContent = "Preview Mode: Enter code FLANNEL2026 on the right to unlock all 6 missions immediately while we attach your live Stripe link.";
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
      fb.style.color = "#24553a";
      fb.textContent = "Founding Family Pass unlocked. Welcome to the Clubhouse.";
      setTimeout(closeUnlockModal, 800);
    } else {
      fb.style.color = "#b83227";
      fb.textContent = "Code not recognized. Check your certificate or try FLANNEL2026.";
    }
  });

  document.getElementById("reset-progress-btn").addEventListener("click", () => {
    state = { ...defaultState };
    saveState();
    renderAll();
    switchView("home");
  });
}

renderAll();
bindEvents();
initCertificateStudio();
checkUrlUnlock();
