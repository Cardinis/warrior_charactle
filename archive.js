// START DATE = 2026-12-21

// oops i shouldn't have released the game before all the hints were done :/
const ARCHIVE_SCHEDULE = {
  1: 23,   // Stonefur
  2: 3,   // Dustpelt
  3: 20,   // Snowfur
  4: 82,   // Stemleaf
  5: 10,   // Brambleclaw
  6: 8,   // Ashfur
  7: 18,   // Cinderheart
  8: 6,   // Tigerclaw
  9: 7,   // Tigerheart
  10: 5, // bluestar
  11: 25, // acorn
  12: 84, // bristlefrost
  13: 34, // rosetail
  14: 36,
  15: 27,
  16: 81,
  17: 12,
  18: 17,
  19: 22,
  20: 85,
  21: 64,
  22: 40,
  23: 11,
  24: 16,
};

function dateFromNumber(n) {
  return new Date(2026, 11, 20 + n); 
}

function numberFromDate(date = new Date()) {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return (day - Date.UTC(2026, 11, 21)) / 86400000 + 1;
}

function formatDate(d) {
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

function scheduledId(n) {
  return n < numberFromDate() ? ARCHIVE_SCHEDULE[n] : undefined;
}

function saveKey(type, n) {
  return `charactle-${type}-${n}-${scheduledId(n) ?? "auto"}`;
}

function menu_slide() {
  const open = document.getElementById("mobile-menu").classList.toggle("active");
  document.getElementById("menu-backdrop").classList.toggle("active", open);
  document.getElementById("menu-button").setAttribute("aria-expanded", open);
}

function renderArchive(grid) {
  grid.innerHTML = "";
  for (let n = numberFromDate() - 1; n >= 1; n--) {
    let result = null;
    try { result = localStorage.getItem(saveKey("result", n)); } catch (e) {}
    const mark = result === "win" ? '<span class="win" aria-label="Won">✓</span>'
               : result === "loss" ? '<span class="loss" aria-label="Lost">✗</span>' : "";
    const date = dateFromNumber(n).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    grid.insertAdjacentHTML("beforeend",
      `<a class="archive-tile" href="index.html?day=${n}"><span>Day #${n}</span><small>${date}</small>${mark}</a>`);
  }
}

function addDayArrows(box) {
  const last = numberFromDate() - 1; 
  const day = Number(new URLSearchParams(location.search).get("day"));
  if (!Number.isInteger(day) || day < 1 || day > last) return;

  const arrow = (n, symbol, label) => n >= 1 && n <= last
    ? `<a class="day-arrow" href="index.html?day=${n}" aria-label="${label}">${symbol}</a>`
    : '<span class="day-arrow"></span>';

  box.querySelector("h2").insertAdjacentHTML("afterend",
    `<nav class="day-nav">${arrow(day - 1, "&larr;", "Previous day")}<span>#${day}</span>${arrow(day + 1, "&rarr;", "Next day")}</nav>`);

  // back button, below the guess box
  box.closest(".layout").insertAdjacentHTML("afterend",
    '<a class="back-button" href="archive.html">Return to archive</a>');
}

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("grid");
  if (!grid) return addDayArrows(document.querySelector(".guess-box"));

  let shown = numberFromDate();
  renderArchive(grid);

  setInterval(() => {
    if (numberFromDate() !== shown) {
      shown = numberFromDate();
      renderArchive(grid);
    }
  }, 30000);

  window.addEventListener("pageshow", () => renderArchive(grid));
});
