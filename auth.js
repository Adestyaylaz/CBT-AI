/* ==================== MENU LOGIN TERPADU ==================== */
const LOGIN_PANEL_CONTENT = {
  mahasiswa: {
    badge: "SI-CBT UPS", // Hapus label "MAHASISWA"
    title: "Portal Ujian & Akademik Mahasiswa",
    desc: "Akses ujian, jadwal, konfirmasi pembayaran, dan nilai dalam satu portal.",
  },
  dosen: {
    badge: "SI-CBT UPS",
    title: "Sistem Manajemen Ujian & Bank Soal Dosen",
    desc: "Kelola bank soal, aktifkan token ujian, dan koreksi nilai dalam satu portal.",
  },
  admin: {
    badge: "SI-CBT UPS",
    title: "Dashboard Admin & Manajemen Sistem CBT",
    desc: "Kelola data kelas, peserta, verifikasi pembayaran, dan jadwal ujian.",
  },
};

function selectLoginTab(role) {
  loginAttempts = 0;

  document.querySelectorAll(".role-switch-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.role === role);
  });

  const info = LOGIN_PANEL_CONTENT[role];
  document.getElementById("login-role-badge").textContent = info.badge;
  document.getElementById("login-brand-title").textContent = info.title;
  document.getElementById("login-brand-desc").textContent = info.desc;

  document
    .getElementById("form-login-mahasiswa")
    .classList.toggle("hidden", role !== "mahasiswa");
  document
    .getElementById("form-login-dosen")
    .classList.toggle("hidden", role !== "dosen");
  document
    .getElementById("form-login-admin")
    .classList.toggle("hidden", role !== "admin");
}

function toggleInputVisibility(inputId, btnEl) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  const isPass = inp.type === "password";
  inp.type = isPass ? "text" : "password";
  btnEl.textContent = isPass ? "Tutup" : "Lihat";
}

function submitLoginMahasiswa() {
  const nimInput = document.getElementById("login-mhs-nim").value.trim();
  if (!nimInput) {
    return showToast("Silakan masukkan NIM Anda terlebih dahulu.", "warn");
  }
  const mhs = db.students.find((s) => s.nim === nimInput);
  if (!mhs) {
    return showToast(
      "NIM tidak ditemukan di database! Silakan hubungi Admin Akademik.",
      "err"
    );
  }
  mhsNimActive = mhs.nim;
  document.getElementById("login-mhs-nim").value = "";
  openRole("mahasiswa");
  showToast(`Selamat datang, ${mhs.nama} (${mhs.nim})`);
}

/* ==================== NAVIGASI UTAMA ==================== */
function openRole(role) {
  currentRole = role;
  document.getElementById("landing-screen").classList.add("hidden");
  document.getElementById("student-screen").classList.add("hidden");
  document.getElementById("staff-screen").classList.add("hidden");

  if (role === "mahasiswa") {
    document.getElementById("student-screen").classList.remove("hidden");
    updateStudentSidebarInfo();
    setStudentStep("MENU");
  } else {
    document.getElementById("staff-screen").classList.remove("hidden");
  }
}

function kembaliKeBeranda() {
  if (cbtTimerInterval) clearInterval(cbtTimerInterval);
  currentRole = "PORTAL";
  document.getElementById("student-screen").classList.add("hidden");
  document.getElementById("staff-screen").classList.add("hidden");
  document.getElementById("landing-screen").classList.remove("hidden");
  document.getElementById("landing-institusi-text").textContent =
    db.settings.namaInstitusi;
}

