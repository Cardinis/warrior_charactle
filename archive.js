// START DATE = 2026-12-21

// oops i shouldn't have released the game before all the hints were done :/
const SCHEDULE = {
  1: 29,   // Stonefur
  2: 4,   // Dustpelt
  3: 25,   // Snowfur
  4: 81,   // Stemleaf
  5: 12,   // Brambleclaw
  6: 10,   // Ashfur
  7: 24,   // Cinderheart
  8: 8,   // Tigerclaw
  9: 9,   // Tigerheart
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

function menu_slide() {
  const open = document.getElementById("mobile-menu").classList.toggle("active");
  document.getElementById("menu-backdrop").classList.toggle("active", open);
  document.getElementById("menu-button").setAttribute("aria-expanded", open);
}

function renderArchive(grid) {
  grid.innerHTML = "";
  for (let n = numberFromDate() - 1; n >= 1; n--) {
    let result = null;
    try { result = localStorage.getItem(`charactle-result-${n}`); } catch (e) {}
    const mark = result === "win" ? '<span class="win" aria-label="Won">✓</span>'
               : result === "loss" ? '<span class="loss" aria-label="Lost">✗</span>' : "";
    grid.insertAdjacentHTML("beforeend",
      `<a class="archive-tile" href="index.html?day=${n}">#${n}${mark}</a>`);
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

  // redraw when coming back with the Back button, so new marks show
  window.addEventListener("pageshow", () => renderArchive(grid));
});