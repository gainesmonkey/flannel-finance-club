import { CREW } from "./characters.js";

const THEMES = {
  buffalo: { base: "#2a1210", stripeA: "rgba(184, 50, 39, 0.58)", stripeB: "rgba(142, 33, 25, 0.45)", accent: "#b83227", gold: "#d49a2a" },
  pine: { base: "#12261b", stripeA: "rgba(36, 85, 58, 0.62)", stripeB: "rgba(25, 64, 42, 0.48)", accent: "#24553a", gold: "#d49a2a" },
  navy: { base: "#132030", stripeA: "rgba(36, 59, 85, 0.62)", stripeB: "rgba(24, 42, 64, 0.5)", accent: "#243b55", gold: "#d49a2a" }
};

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(/\s+/);
  let line = "";
  let currentY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = words[i] + " ";
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) ctx.fillText(line.trim(), x, currentY);
}

export function initCertificateStudio(isUnlockedFn = () => false) {
  const canvas = document.getElementById("cert-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const recipientEl = document.getElementById("cert-recipient");
  const fromEl = document.getElementById("cert-from");
  const noteEl = document.getElementById("cert-note");
  const charEl = document.getElementById("cert-character");
  const themeEl = document.getElementById("cert-theme");
  const codeEl = document.getElementById("cert-code");
  const codeFieldEl = document.getElementById("cert-code-field");
  const downloadBtn = document.getElementById("cert-download-btn");
  const printBtn = document.getElementById("cert-print-btn");
  const buyBtn = document.getElementById("cert-buy-btn");
  const lockNote = document.getElementById("cert-lock-note");
  const printTip = document.getElementById("cert-print-tip");

  function syncLockUi() {
    const unlocked = Boolean(isUnlockedFn());
    if (codeFieldEl) codeFieldEl.hidden = !unlocked;
    if (downloadBtn) downloadBtn.hidden = !unlocked;
    if (printBtn) printBtn.hidden = !unlocked;
    if (buyBtn) buyBtn.hidden = unlocked;
    if (lockNote) lockNote.hidden = unlocked;
    if (printTip) printTip.hidden = !unlocked;
    return unlocked;
  }

  const imgCache = new Map();

  function loadPortrait(src) {
    if (imgCache.has(src)) return Promise.resolve(imgCache.get(src));
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        imgCache.set(src, img);
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function renderCert() {
    const w = canvas.width;
    const h = canvas.height;
    const theme = THEMES[themeEl.value] || THEMES.buffalo;
    const crew = CREW.find((c) => c.id === charEl.value) || CREW[0];
    const portrait = await loadPortrait(crew.image);

    // 1. Woven Flannel Border Background
    ctx.fillStyle = theme.base;
    ctx.fillRect(0, 0, w, h);

    const tile = 54;
    ctx.fillStyle = theme.stripeA;
    for (let x = 0; x < w; x += tile * 2) ctx.fillRect(x, 0, tile, h);
    ctx.fillStyle = theme.stripeB;
    for (let y = 0; y < h; y += tile * 2) ctx.fillRect(0, y, w, tile);

    // 2. Inner Cream Parchment Card
    const pad = 74;
    ctx.fillStyle = "#fbf7f0";
    ctx.fillRect(pad, pad, w - pad * 2, h - pad * 2);

    // Double Gold Heritage Frame
    ctx.strokeStyle = theme.gold;
    ctx.lineWidth = 6;
    ctx.strokeRect(pad + 18, pad + 18, w - (pad + 18) * 2, h - (pad + 18) * 2);
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(pad + 30, pad + 30, w - (pad + 30) * 2, h - (pad + 30) * 2);

    // 3. Top Header Banner
    ctx.fillStyle = theme.accent;
    ctx.font = "700 28px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("OFFICIAL CHRISTMAS 2026 FOUNDING FAMILY GIFT CERTIFICATE", w / 2, 180);

    ctx.fillStyle = "#2a1d15";
    ctx.font = "700 72px 'Fredoka', sans-serif";
    ctx.fillText("Flannel Finance Club", w / 2, 265);

    ctx.fillStyle = "#6c5343";
    ctx.font = "600 26px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Underneath the Suits, We're All Monkeys. We Just Prefer Flannel.", w / 2, 315);

    // Divider line
    ctx.strokeStyle = "#e5d8c5";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(180, 352);
    ctx.lineTo(w - 180, 352);
    ctx.stroke();

    // 4. Portrait Circle on Left
    const cx = 365;
    const cy = 640;
    const radius = 210;
    if (portrait) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(portrait, cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.restore();
    }
    ctx.strokeStyle = theme.gold;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#2a1d15";
    ctx.font = "700 30px 'Fredoka', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(crew.name + " (" + crew.species + ")", cx, cy + radius + 48);
    ctx.fillStyle = theme.accent;
    ctx.font = "700 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(crew.superpowerTitle, cx, cy + radius + 82);

    // 5. Right Column Personalization
    const rx = 640;
    ctx.textAlign = "left";

    ctx.fillStyle = "#6c5343";
    ctx.font = "700 24px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("PROUDLY PRESENTED TO:", rx, 445);

    ctx.fillStyle = theme.accent;
    ctx.font = "700 66px 'Fredoka', sans-serif";
    ctx.fillText(recipientEl.value.trim() || "Future Money Master", rx, 522);

    ctx.fillStyle = "#2a1d15";
    ctx.font = "500 28px 'Plus Jakarta Sans', sans-serif";
    wrapText(
      ctx,
      noteEl.value.trim() || "Welcome to the Flannel Finance Club.",
      rx,
      588,
      860,
      40
    );

    ctx.fillStyle = "#6c5343";
    ctx.font = "700 26px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("With love from: " + (fromEl.value.trim() || "Your Family"), rx, 770);

    // 6. Access Box
    ctx.fillStyle = "#fff";
    ctx.fillRect(rx, 815, 845, 195);
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(rx, 815, 845, 195);

    ctx.fillStyle = "#2a1d15";
    ctx.font = "700 26px 'Fredoka', sans-serif";
    ctx.fillText("How to Enter the Clubhouse:", rx + 28, 868);

    const unlocked = syncLockUi();
    ctx.fillStyle = "#4a3427";
    ctx.font = "600 24px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("1. Visit flannelfinanceclub.com on any phone, iPad, or laptop", rx + 28, 916);
    const displayCode = unlocked
      ? (codeEl.value.trim().toUpperCase() || "YOUR RECEIPT CODE")
      : "SENT IN YOUR RECEIPT EMAIL";
    ctx.fillText("2. Click Founding Pass and enter your code: " + displayCode, rx + 28, 962);

    // Footer Seal
    ctx.fillStyle = "#6c5343";
    ctx.font = "600 20px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Lifetime Family Pass | All 12 Kids & Teens Missions + 4 Parent Labs + Real Primate Wildlife Cards + 2027 Drops Included", w / 2, h - 148);

    // Subtle organic gifting footer line
    ctx.fillStyle = "#8a6f5e";
    ctx.font = "600 17px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Gift a Founding Family Pass at flannelfinanceclub.com", w / 2, h - 118);

    // Subtle Preview-Only watermark before purchase
    if (!unlocked) {
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-0.26);
      ctx.fillStyle = "rgba(184, 50, 39, 0.14)";
      ctx.font = "800 118px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("PREVIEW ONLY", 0, 36);
      ctx.restore();
    }
  }

  [recipientEl, fromEl, noteEl, charEl, themeEl, codeEl].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", renderCert);
    el.addEventListener("change", renderCert);
  });

  window.addEventListener("ffc:unlock-change", renderCert);

  downloadBtn.addEventListener("click", () => {
    if (!isUnlockedFn()) return;
    const link = document.createElement("a");
    const safeName = (recipientEl.value.trim() || "Family").replace(/[^a-z0-9]/gi, "_");
    link.download = `Flannel_Finance_Christmas_Gift_${safeName}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  });

  printBtn.addEventListener("click", () => {
    if (!isUnlockedFn()) return;
    const printImg = document.getElementById("print-certificate-img");
    printImg.src = canvas.toDataURL("image/png");
    setTimeout(() => window.print(), 120);
  });

  renderCert();
}
