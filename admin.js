let activeStaffRole = "ADMIN";

/* ==================== AUTENTIKASI ADMIN & WORKSPACE STAFF ==================== */
function submitLoginAdmin() {
  const pin = document.getElementById("auth-admin-pin").value.trim();
  if (!pin) {
    return showToast("Silakan masukkan PIN Admin terlebih dahulu.", "warn");
  }
  if (pin !== db.settings.pinAdmin) {
    return showToast("PIN Administrator tidak valid!", "err");
  }
  document.getElementById("auth-admin-pin").value = "";
  openRole("admin");
  masukKeStaffWorkspace(
    "ADMIN",
    "Admin Keuangan & Akademik",
  );
  showToast("Berhasil masuk sebagai Admin Akademik & Keuangan.");
}

function masukKeStaffWorkspace(roleLabel, namaUser, subUser) {
  activeStaffRole = roleLabel === "DOSEN" ? "DOSEN" : "ADMIN";
  const isDosen = activeStaffRole === "DOSEN";

  document.getElementById("staff-workspace").classList.remove("hidden");
  document.getElementById("staff-role-tag").textContent = roleLabel;
  document.getElementById("staff-user-name").textContent = namaUser;
  document.getElementById("staff-user-sub").textContent = subUser;
  document.getElementById("staff-page-institusi").textContent =
    db.settings.namaInstitusi;
  document.getElementById(
    "staff-ta-badge"
  ).textContent = `TA ${db.settings.tahunAkademik}`;

  // Menu khusus ADMIN (disembunyikan untuk DOSEN)
  ["nav-kelas", "nav-mapel", "nav-pengaturan"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("hidden", isDosen);
  });

  // Menu khusus DOSEN (disembunyikan untuk ADMIN)
  ["nav-soal", "nav-rekap"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("hidden", !isDosen);
  });

  // Label menu dinamis sesuai role
  const navSiswaSpan = document.querySelector("#nav-siswa span");
  if (navSiswaSpan) {
    navSiswaSpan.textContent = isDosen
      ? "Data Mahasiswa"
      : "Data Mahasiswa & Keuangan";
  }

  const navMapelSpan = document.querySelector("#nav-mapel span");
  if (navMapelSpan) {
    navMapelSpan.textContent = "Jadwal & Sesi Ujian";
  }

  // Badge pembayaran hanya muncul untuk ADMIN
  const badgeBayar = document.getElementById("badge-pending-bayar");
  if (badgeBayar) badgeBayar.classList.toggle("hidden", isDosen);

  updateSidebarBadges();
  switchStaffMenu("dashboard");
}

function logoutStaff() {
  kembaliKeBeranda();
}

function updateSidebarBadges() {
  const isDosen = activeStaffRole === "DOSEN";
  const pendingPay = db.students.filter(
    (s) => s.statusBayar === "MENUNGGU"
  ).length;
  const resultsSource =
    isDosen && typeof getResultsDosen === "function"
      ? getResultsDosen()
      : db.results;
  const pendingEssay = resultsSource.filter(
    (r) => r.statusNilai === "MENUNGGU KOREKSI"
  ).length;

  const b1 = document.getElementById("badge-pending-bayar");
  const b2 = document.getElementById("badge-pending-esai");
  if (b1) b1.textContent = pendingPay;
  if (b2) b2.textContent = pendingEssay;
}

function switchStaffMenu(menuId) {
  const isDosen = activeStaffRole === "DOSEN";

  // Proteksi akses menu berdasarkan role
  if (isDosen && ["kelas", "mapel", "pengaturan"].includes(menuId)) {
    return showToast("Menu ini khusus Administrator.", "warn");
  }
  if (!isDosen && ["soal", "rekap"].includes(menuId)) {
    return showToast("Menu ini khusus Dosen Pengampu.", "warn");
  }

  activeStaffMenu = menuId;
  document
    .querySelectorAll(".staff-module")
    .forEach((m) => m.classList.add("hidden"));
  document.getElementById(`mod-${menuId}`).classList.remove("hidden");
  document
    .querySelectorAll(".side-link")
    .forEach((btn) => btn.classList.remove("active"));
  document.getElementById(`nav-${menuId}`)?.classList.add("active");

  const titles = {
    dashboard: "Dashboard Utama",
    kelas: "Manajemen Kelas",
    siswa: isDosen ? "Data Mahasiswa" : "Data Mahasiswa & Keuangan",
    mapel: "Jadwal & Sesi Ujian",
    soal: "Bank Soal & Token Ujian",
    rekap: "Rekap Nilai & Koreksi Esai",
    pengaturan: "Pengaturan Sistem",
  };
  document.getElementById("staff-page-title").textContent = titles[menuId];

  if (menuId === "dashboard") {
    isDosen ? renderDashboardDosen() : renderDashboardStaff();
  }
  if (menuId === "kelas") renderModulKelas();
  if (menuId === "siswa") {
    isDosen ? renderDataMahasiswaDosen() : renderModulSiswa();
  }
  if (menuId === "mapel" && typeof renderModulMapel === "function") {
    renderModulMapel();
  }
  if (menuId === "soal") renderModulSoalToken();
  if (menuId === "rekap") renderModulRekapKoreksi();
  if (menuId === "pengaturan") renderModulPengaturan();
}

/* ==================== MODUL 1: DASHBOARD ADMIN ==================== */
function renderDashboardStaff() {
  const lunas = db.students.filter((s) => s.statusBayar === "LUNAS").length;
  const tunggu = db.students.filter((s) => s.statusBayar === "MENUNGGU").length;
  const aktifExam = db.exams.filter((e) => e.status === "AKTIF").length;
  const antreanEsai = db.results.filter(
    (r) => r.statusNilai === "MENUNGGU KOREKSI"
  ).length;
  const finals = db.results.filter((r) => r.statusNilai === "FINAL");
  const avg = finals.length
    ? Math.round(finals.reduce((a, b) => a + b.nilaiAkhir, 0) / finals.length)
    : 0;

  document.getElementById("mod-dashboard").innerHTML = `
    <div class="stat-grid" style="margin-bottom:20px;">
      <div class="stat-card"><span>Total Mahasiswa</span><strong>${
        db.students.length
      }</strong><small>${lunas} Lunas • ${tunggu} Menunggu</small></div>
      <div class="stat-card"><span>Kelas &amp; Mapel</span><strong>${
        db.classes.length
      } Kelas</strong><small>${
    db.subjects.length
  } Jadwal Terdaftar</small></div>
      <div class="stat-card"><span>Token Ujian Aktif</span><strong>${aktifExam} / ${
    db.exams.length
  }</strong><small>${db.questions.length} Butir Bank Soal</small></div>
      <div class="stat-card"><span>Antrean Koreksi</span><strong>${antreanEsai}</strong><small>Rata-rata FINAL: ${avg}</small></div>
    </div>

    <div class="two-col-grid">
      <div class="glass-card">
        <div class="card-header-flex" style="margin-bottom:14px;">
          <h3>Jadwal &amp; Sesi Aktif</h3>
          <button class="btn btn-soft-pill btn-sm" onclick="switchStaffMenu('mapel')">Kelola Jadwal →</button>
        </div>
        ${db.exams
          .map(
            (ex) => `
          <div style="padding:12px 14px; border-radius:14px; background:#f6f9fe; border:1px solid #DAE8FB; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;">
            <div>
              <strong>${esc(ex.judul)}</strong>
              <div class="muted-text" style="font-size:12px;">Durasi: ${
                ex.durasiMenit
              } Menit</div>
            </div>
            <div style="text-align:right;">
              <div style="font-family:'JetBrains Mono',monospace; font-weight:800;">${esc(
                ex.token
              )}</div>
              <span class="badge ${
                ex.status === "AKTIF" ? "badge-ok" : "badge-no"
              }">${esc(ex.status)}</span>
            </div>
          </div>
        `
          )
          .join("")}
      </div>

      <div class="glass-card">
        <div class="card-header-flex" style="margin-bottom:14px;">
          <h3>Status Pembayaran Peserta</h3>
          <button class="btn btn-soft-pill btn-sm" onclick="switchStaffMenu('siswa')">Verifikasi →</button>
        </div>
        ${db.students
          .slice(0, 5)
          .map(
            (s) => `
          <div style="padding:11px 14px; border-radius:14px; background:#f6f9fe; border:1px solid #DAE8FB; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;">
            <div>
              <strong>${esc(s.nama)}</strong>
              <div class="muted-text" style="font-size:12px; font-family:'JetBrains Mono',monospace;">NIM: ${esc(
                s.nim
              )}</div>
            </div>
            ${paymentBadgeHtml(s.statusBayar)}
          </div>
        `
          )
          .join("")}
      </div>
    </div>
  `;
}

/* ==================== MODUL 2: MANAJEMEN KELAS ==================== */
function renderModulKelas() {
  const wrap = document.getElementById("kelas-cards-container");
  wrap.innerHTML = db.classes
    .map((c) => {
      const jml = db.students.filter((s) => s.kelasId === c.id).length;
      return `
        <div class="glass-card" style="padding:20px;">
          <div class="card-header-flex">
            <span class="card-tag tag-lavender" style="margin:0;">${esc(
              c.id
            )}</span>
            <div class="btn-row">
              <button class="btn btn-soft-pill btn-sm" onclick="editKelas('${esc(
                c.id
              )}')">Ubah</button>
              <button class="btn btn-white-pill btn-sm" onclick="hapusKelas('${esc(
                c.id
              )}')">Hapus</button>
            </div>
          </div>
          <h4 style="margin:12px 0 4px;">${esc(c.nama)}</h4>
          <p class="muted-text">Wali: ${esc(c.waliDosen)}</p>
          <div style="margin-top:14px; padding-top:10px; border-top:1px solid #DAE8FB; font-size:12.5px; display:flex; justify-content:space-between;">
            <span>Terisi: <strong>${jml}</strong> / ${c.kapasitas} Mhs</span>
            <span>TA ${esc(c.tahunAjaran)}</span>
          </div>
        </div>
      `;
    })
    .join("");
}

function simpanKelas() {
  const editId = document.getElementById("kelas-edit-id").value;
  const nama = document.getElementById("kelas-nama").value.trim();
  const waliDosen = document.getElementById("kelas-wali").value.trim();
  const kapasitas = Number(document.getElementById("kelas-kapasitas").value);
  if (!nama) return showToast("Nama kelas wajib diisi.", "warn");

  if (editId) {
    const target = db.classes.find((c) => c.id === editId);
    if (target) {
      target.nama = nama;
      target.waliDosen = waliDosen;
      target.kapasitas = kapasitas;
    }
    showToast("Data kelas diperbarui.");
  } else {
    db.classes.push({
      id: `KLS-0${db.classes.length + 1}`,
      nama,
      waliDosen,
      kapasitas,
      tahunAjaran: "2026/2027",
    });
    showToast("Kelas baru ditambahkan.");
  }
  saveDb();
  resetFormKelas();
  renderModulKelas();
}

function editKelas(id) {
  const c = db.classes.find((item) => item.id === id);
  if (!c) return;
  document.getElementById("kelas-edit-id").value = c.id;
  document.getElementById(
    "kelas-form-title"
  ).textContent = `Edit Kelas ${c.id}`;
  document.getElementById("kelas-nama").value = c.nama;
  document.getElementById("kelas-wali").value = c.waliDosen;
  document.getElementById("kelas-kapasitas").value = c.kapasitas;
  document.getElementById("btn-batal-kelas").classList.remove("hidden");
}

function resetFormKelas() {
  document.getElementById("kelas-edit-id").value = "";
  document.getElementById("kelas-form-title").textContent = "Tambah Kelas Baru";
  document.getElementById("kelas-nama").value = "";
  document.getElementById("btn-batal-kelas").classList.add("hidden");
}

function hapusKelas(id) {
  db.classes = db.classes.filter((c) => c.id !== id);
  saveDb();
  renderModulKelas();
  showToast("Kelas dihapus.", "info");
}

/* ==================== MODUL 3: DATA MAHASISWA & KEUANGAN ==================== */
function renderModulSiswa() {
  const modSiswa = document.getElementById("mod-siswa");
  const firstCard = modSiswa.querySelectorAll(".glass-card")[0];
  if (firstCard) firstCard.classList.remove("hidden");
  const filterStatus = document.getElementById("filter-siswa-status");
  if (filterStatus) filterStatus.classList.remove("hidden");

  const secondCard = modSiswa.querySelectorAll(".glass-card")[1];
  if (secondCard) {
    const h3 = secondCard.querySelector("h3");
    const p = secondCard.querySelector("p");
    if (h3) h3.textContent = "2. Data Mahasiswa & Verifikasi Keuangan";
    if (p)
      p.textContent =
        "Periksa file bukti bayar mahasiswa dan ubah status menjadi LUNAS atau DITOLAK.";
  }

  const theadTr = modSiswa.querySelector("table thead tr");
  if (theadTr) {
    theadTr.innerHTML = `
      <th>NIM &amp; Mahasiswa</th>
      <th>Kelas</th>
      <th>Tagihan</th>
      <th>Bukti Bayar</th>
      <th>Status</th>
      <th>Verifikasi Admin</th>
    `;
  }

  const sel = document.getElementById("adm-new-kelas");
  sel.innerHTML = db.classes
    .map((c) => `<option value="${esc(c.id)}">${esc(c.nama)}</option>`)
    .join("");
  renderTabelSiswa();
}

function daftarkanMahasiswaBaru() {
  const nim = document.getElementById("adm-new-nim").value.trim();
  const nama = document.getElementById("adm-new-nama").value.trim();
  const kelasId = document.getElementById("adm-new-kelas").value;
  const nominalTagihan = Number(
    document.getElementById("adm-new-nominal").value
  );

  if (!/^\d{10}$/.test(nim))
    return showToast("NIM wajib 10 digit angka!", "err");
  if (db.students.some((s) => s.nim === nim))
    return showToast("NIM sudah terdaftar!", "err");
  if (!nama) return showToast("Nama mahasiswa wajib diisi!", "warn");

  db.students.unshift({
    nim,
    nama,
    kelasId,
    nominalTagihan,
    statusBayar: "BELUM",
    buktiBayar: "-",
    buktiFileData: null,
    buktiFileType: null,
    tanggalUpdate: new Date().toISOString().split("T")[0],
  });
  saveDb();
  document.getElementById("adm-new-nim").value = "";
  document.getElementById("adm-new-nama").value = "";
  renderTabelSiswa();
  showToast(`Peserta ${nama} (${nim}) terdaftar dengan status BELUM.`);
}

function verifikasiBayarStaff(nim, statusBaru) {
  const s = db.students.find((item) => item.nim === nim);
  if (!s) return;
  s.statusBayar = statusBaru;
  s.tanggalUpdate = new Date().toISOString().split("T")[0];
  saveDb();
  renderTabelSiswa();
  showToast(
    `Status pembayaran NIM ${nim} diubah menjadi ${statusBaru}.`,
    statusBaru === "LUNAS" ? "success" : "warn"
  );
}

function bukaModalBuktiAdmin(nim) {
  const s = db.students.find((item) => item.nim === nim);
  if (!s || !s.buktiFileData) {
    return showToast("File bukti transfer belum diunggah.", "info");
  }

  document.getElementById("modal-bukti-title").textContent = `${s.nama} (${s.nim})`;
  const body = document.getElementById("modal-bukti-body");

  if (s.buktiFileType && s.buktiFileType.startsWith("image/")) {
    body.innerHTML = `
      <img src="${s.buktiFileData}" alt="Bukti Transfer" style="max-width:100%; max-height:420px; border-radius:12px;" />
      <p class="muted-text" style="margin-top:10px; font-size:12px;">${esc(s.buktiBayar)}</p>
    `;
  } else {
    body.innerHTML = `
      <p style="font-weight:700; margin-bottom:12px;">Dokumen PDF: ${esc(s.buktiBayar)}</p>
      <a href="${s.buktiFileData}" download="${esc(s.buktiBayar)}" class="btn btn-dark-pill btn-sm">Unduh File PDF</a>
    `;
  }

  document.getElementById("modal-bukti-admin").classList.remove("hidden");
}

function tutupModalBuktiAdmin() {
  document.getElementById("modal-bukti-admin").classList.add("hidden");
}

function renderTabelSiswa() {
  const kw = (document.getElementById("filter-siswa-search")?.value || "")
    .trim()
    .toLowerCase();
  const st = document.getElementById("filter-siswa-status")?.value || "ALL";
  const filtered = db.students.filter((s) => {
    const okKw = s.nama.toLowerCase().includes(kw) || s.nim.includes(kw);
    const okSt = st === "ALL" || s.statusBayar === st;
    return okKw && okSt;
  });

  const tbody = document.getElementById("tbody-siswa-keuangan");
  tbody.innerHTML =
    filtered
      .map((s) => {
        const kls = db.classes.find((c) => c.id === s.kelasId);
        return `
        <tr>
          <td><strong>${esc(
            s.nama
          )}</strong><br/><span class="muted-text" style="font-family:'JetBrains Mono',monospace;">${esc(
          s.nim
        )}</span></td>
          <td>${esc(kls?.nama || s.kelasId)}</td>
          <td>Rp ${Number(s.nominalTagihan).toLocaleString("id-ID")}</td>
          <td style="font-family:'JetBrains Mono',monospace; font-size:12px;">
            <div>${esc(s.buktiBayar)}</div>
            ${
              s.buktiFileData
                ? `<button class="btn btn-soft-pill btn-sm" style="margin-top:6px;" onclick="bukaModalBuktiAdmin('${esc(
                    s.nim
                  )}')">Lihat File</button>`
                : ""
            }
          </td>
          <td>${paymentBadgeHtml(s.statusBayar)}</td>
          <td>
            <div class="btn-row">
              <button class="btn btn-dark-pill btn-sm" onclick="verifikasiBayarStaff('${esc(
                s.nim
              )}', 'LUNAS')">LUNAS</button>
              <button class="btn btn-white-pill btn-sm" onclick="verifikasiBayarStaff('${esc(
                s.nim
              )}', 'DITOLAK')">DITOLAK</button>
            </div>
          </td>
        </tr>
      `;
      })
      .join("") ||
    `<tr><td colspan="6" class="muted-text">Tidak ada data mahasiswa yang sesuai.</td></tr>`;
}

/* ==================== MODUL 7: PENGATURAN SISTEM ==================== */
function renderModulPengaturan() {
  document.getElementById("set-institusi").value = db.settings.namaInstitusi;
  document.getElementById("set-ta").value = db.settings.tahunAkademik;
  document.getElementById("set-pin").value = db.settings.pinAdmin;
  document.getElementById("set-wajib-lunas").checked =
    db.settings.wajibLunasUjian;
}

function simpanPengaturanSistem() {
  db.settings.namaInstitusi = document
    .getElementById("set-institusi")
    .value.trim();
  db.settings.tahunAkademik = document.getElementById("set-ta").value.trim();
  db.settings.pinAdmin = document.getElementById("set-pin").value.trim();
  db.settings.wajibLunasUjian =
    document.getElementById("set-wajib-lunas").checked;
  saveDb();
  document.getElementById("staff-page-institusi").textContent =
    db.settings.namaInstitusi;
  document.getElementById(
    "staff-ta-badge"
  ).textContent = `TA ${db.settings.tahunAkademik}`;
  showToast("Pengaturan sistem SI-CBT UPS berhasil disimpan.");
}

function resetSemuaDataDemo() {
  db = structuredClone(INITIAL_DB);
  saveDb();
  renderModulPengaturan();
  showToast("Seluruh data aplikasi berhasil direset ke kondisi awal.", "info");
}

/* ==================== INISIALISASI AWAL ==================== */
document.addEventListener("DOMContentLoaded", () => {
  selectLoginTab("mahasiswa");
});