// START DATE = 2026-12-21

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