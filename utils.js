let db = loadDb();
let currentRole = "PORTAL";
let currentDosen = DOSEN_LIST[0];
let activeStaffMenu = "dashboard";
let selectedExamId = db.exams[0]?.id || "UJN-01";
let loginAttempts = 0;

// State Mahasiswa
let mhsNimActive = "2401010001";
let mhsStudentObj = null;
let uploadedBuktiFile = null; // { name, dataUrl, type }
let tokenAttempts = 0;
let cbtExamObj = null;
let cbtQuestions = [];
let cbtCurrentIdx = 0;
let cbtAnswers = {};
let cbtSecondsLeft = 0;
let cbtTimerInterval = null;

function loadDb() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DB));
    return structuredClone(INITIAL_DB);
  }
  return JSON.parse(raw);
}

function saveDb() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {
    showToast("Penyimpanan browser penuh. Gunakan file gambar berukuran lebih kecil.", "warn");
  }
  updateSidebarBadges();
  updateStudentSidebarInfo();
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg, type = "success") {
  const box = document.getElementById("toast-container");
  const item = document.createElement("div");
  item.className = `toast toast-${type}`;
  item.innerHTML = `<span class="toast-dot"></span><span>${esc(msg)}</span>`;
  box.appendChild(item);
  setTimeout(() => {
    item.style.opacity = "0";
    item.style.transition = "0.2s ease";
    setTimeout(() => item.remove(), 220);
  }, 3400);
}

function paymentBadgeHtml(status) {
  const cls =
    status === "LUNAS"
      ? "badge-ok"
      : status === "MENUNGGU"
      ? "badge-wait"
      : "badge-no";
  return `<span class="badge ${cls}">${esc(status)}</span>`;
}

