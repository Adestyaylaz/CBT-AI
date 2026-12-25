/* ==================== AUTENTIKASI DOSEN ==================== */
function submitLoginDosen() {
  if (loginAttempts >= 3) {
    return showToast(
      "Akses ditolak! Percobaan login Dosen melebihi 3 kali.",
      "err"
    );
  }
  const idInput = document
    .getElementById("auth-dosen-id")
    .value.trim()
    .toUpperCase();
  const pin = document.getElementById("auth-dosen-pin").value.trim();
  if (!idInput) {
    return showToast("Silakan masukkan ID Dosen atau NIDN terlebih dahulu.", "warn");
  }
  if (!pin) {
    return showToast("Silakan masukkan PIN Dosen terlebih dahulu.", "warn");
  }
  const found = DOSEN_LIST.find(
    (d) => (d.id.toUpperCase() === idInput || d.nidn === idInput) && d.pin === pin
  );
  if (!found) {
    loginAttempts += 1;
    return showToast(
      `ID Dosen/NIDN & PIN tidak cocok! Percobaan ${loginAttempts}/3.`,
      "err"
    );
  }

  loginAttempts = 0;
  currentDosen = found;
  document.getElementById("auth-dosen-id").value = "";
  document.getElementById("auth-dosen-pin").value = "";
  openRole("dosen");
  masukKeStaffWorkspace(
    "DOSEN",
    found.nama,
    `ID: ${found.id} • NIDN: ${found.nidn}`
  );
  showToast(`Selamat datang, ${found.nama}`);
}

/* Helper isolasi data per dosen */
function getExamsDosen() {
  if (!currentDosen) return [];
  return db.exams.filter((e) => e.dosenId === currentDosen.id);
}

function getResultsDosen() {
  const examIds = getExamsDosen().map((e) => e.id);
  return db.results.filter((r) => examIds.includes(r.ujianId));
}

/* ==================== MENU 1: DASHBOARD DOSEN (TANPA PEMBAYARAN) ==================== */
function renderDashboardDosen() {
  const exams = getExamsDosen();
  const results = getResultsDosen();
  const aktifExam = exams.filter((e) => e.status === "AKTIF");
  const antreanEsai = results.filter((r) => r.statusNilai === "MENUNGGU KOREKSI");
  const finals = results.filter((r) => r.statusNilai === "FINAL");
  const avg = finals.length
    ? Math.round(finals.reduce((a, b) => a + b.nilaiAkhir, 0) / finals.length)
    : 0;
  const totalSoal = db.questions.filter((q) =>
    exams.some((e) => e.id === q.ujianId)
  ).length;

  document.getElementById("mod-dashboard").innerHTML = `
    <div class="stat-grid" style="margin-bottom:20px;">
      <div class="stat-card"><span>Token Ujian Aktif</span><strong>${aktifExam.length} / ${exams.length}</strong><small>${totalSoal} Butir Bank Soal</small></div>
      <div class="stat-card"><span>Antrean Koreksi Esai</span><strong>${antreanEsai.length}</strong><small>Menunggu penilaian</small></div>
      <div class="stat-card"><span>Peserta Nilai FINAL</span><strong>${finals.length}</strong><small>Rata-rata FINAL: ${avg}</small></div>
      <div class="stat-card"><span>Total Mahasiswa</span><strong>${db.students.length}</strong><small>Terdaftar di sistem</small></div>
    </div>

    <div class="two-col-grid">
      <div class="glass-card">
        <div class="card-header-flex" style="margin-bottom:14px;">
          <h3>Token Ujian Aktif</h3>
          <button class="btn btn-soft-pill btn-sm" onclick="switchStaffMenu('soal')">Kelola Token →</button>
        </div>
        ${
          aktifExam.length
            ? aktifExam
                .map(
                  (ex) => `
          <div style="padding:12px 14px; border-radius:14px; background:#f6f9fe; border:1px solid #DAE8FB; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;">
            <div>
              <strong>${esc(ex.judul)}</strong>
              <div class="muted-text" style="font-size:12px;">Durasi: ${ex.durasiMenit} Menit</div>
            </div>
            <div style="text-align:right;">
              <div style="font-family:'JetBrains Mono',monospace; font-weight:800;">${esc(ex.token)}</div>
              <span class="badge badge-ok">${esc(ex.status)}</span>
            </div>
          </div>`
                )
                .join("")
            : `<p class="muted-text">Belum ada token ujian yang aktif.</p>`
        }
      </div>

      <div class="glass-card">
        <div class="card-header-flex" style="margin-bottom:14px;">
          <h3>Antrean Koreksi Esai</h3>
          <button class="btn btn-soft-pill btn-sm" onclick="switchStaffMenu('rekap')">Buka Rekap →</button>
        </div>
        ${
          antreanEsai.length
            ? antreanEsai
                .slice(0, 5)
                .map(
                  (r) => `
          <div style="padding:11px 14px; border-radius:14px; background:#f6f9fe; border:1px solid #DAE8FB; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;">
            <div>
              <strong>${esc(r.namaMahasiswa)}</strong>
              <div class="muted-text" style="font-size:12px;">${esc(r.judulUjian)} • Skor PG: ${r.skorPG}</div>
            </div>
            <button class="btn btn-dark-pill btn-sm" onclick="switchStaffMenu('rekap'); bukaPanelKoreksiEsai('${esc(r.id)}')">Koreksi</button>
          </div>`
                )
                .join("")
            : `<p class="muted-text">Semua jawaban esai sudah dikoreksi (FINAL).</p>`
        }
      </div>
    </div>
  `;
}

/* ==================== MENU 2: DATA MAHASISWA (READ-ONLY) ==================== */
function renderDataMahasiswaDosen() {
  const modSiswa = document.getElementById("mod-siswa");
  const firstCard = modSiswa.querySelectorAll(".glass-card")[0];
  if (firstCard) firstCard.classList.add("hidden");
  const filterStatus = document.getElementById("filter-siswa-status");
  if (filterStatus) filterStatus.classList.add("hidden");

  const secondCard = modSiswa.querySelectorAll(".glass-card")[1];
  if (secondCard) {
    const h3 = secondCard.querySelector("h3");
    const p = secondCard.querySelector("p");
    if (h3) {
      h3.textContent = "Data Mahasiswa"; // atau "" + classList.add("hidden") kalau mau judulnya hilang sama sekali
    }
    if (p) {
      p.textContent = "";
      p.classList.add("hidden");
    }
  }

  const theadTr = modSiswa.querySelector("table thead tr");
  if (theadTr) {
    theadTr.innerHTML = `
      <th>No</th>
      <th>Nama</th>
      <th>NIM</th>
      <th>Prodi</th>
      <th>Kelas</th>
    `;
  }

  const kw = (document.getElementById("filter-siswa-search")?.value || "")
    .trim()
    .toLowerCase();
  const filtered = db.students.filter((s) => {
    const kls = db.classes.find((c) => c.id === s.kelasId);
    const namaKls = (kls?.nama || "").toLowerCase();
    return (
      s.nama.toLowerCase().includes(kw) ||
      s.nim.includes(kw) ||
      namaKls.includes(kw)
    );
  });

  const tbody = document.getElementById("tbody-siswa-keuangan");
  tbody.innerHTML =
    filtered
      .map((s, idx) => {
        const kls = db.classes.find((c) => c.id === s.kelasId);
        const prodi =
          s.prodi ||
          (kls?.nama?.includes("Sistem Informasi") ? "Sistem Informasi" : "-");
        return `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${esc(s.nama)}</strong></td>
          <td style="font-family:'JetBrains Mono',monospace;">${esc(s.nim)}</td>
          <td>${esc(prodi)}</td>
          <td>${esc(kls?.nama || s.kelasId)}</td>
        </tr>`;
      })
      .join("") ||
    `<tr><td colspan="5" class="muted-text">Tidak ada data mahasiswa yang sesuai.</td></tr>`;
}

/* ==================== MENU 3: BANK SOAL & TOKEN UJIAN ==================== */
function buatTokenUnik() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let t = "";
  for (let i = 0; i < 8; i++)
    t += chars[Math.floor(Math.random() * chars.length)];
  return t;
}

function renderModulSoalToken() {
  const isDosen = typeof activeStaffRole !== "undefined" && activeStaffRole === "DOSEN";
  const exams = isDosen ? getExamsDosen() : db.exams;

  if (!exams.some((e) => e.id === selectedExamId)) {
    selectedExamId = exams[0]?.id || null;
  }

  document.getElementById("ex-mapel").innerHTML = db.subjects
    .map(
      (s) =>
        `<option value="${esc(s.id)}">${esc(s.kode)} - ${esc(
          s.namaMapel
        )}</option>`
    )
    .join("");

  const grid = document.getElementById("grid-kartu-token");
  grid.innerHTML = exams.length
    ? exams
        .map((ex) => {
          const qCount = db.questions.filter((q) => q.ujianId === ex.id).length;
          const isSel = ex.id === selectedExamId;
          return `
        <div class="token-card ${
          isSel ? "selected" : ""
        }" onclick="pilihSesiUjian('${esc(ex.id)}')">
          <div class="card-header-flex">
            <span style="font-size:12px; font-weight:700; color:#3E5BA3;">${esc(
              ex.id
            )}</span>
            <button class="badge ${
              ex.status === "AKTIF" ? "badge-ok" : "badge-no"
            }" style="cursor:pointer;" onclick="event.stopPropagation(); toggleTokenStatus('${esc(
            ex.id
          )}')">
              ${esc(ex.status)}
            </button>
          </div>
          <h4 style="margin:8px 0 4px;">${esc(ex.judul)}</h4>
          <div class="muted-text" style="font-size:12px;">${qCount} Butir Soal • ${
            ex.durasiMenit
          } Menit</div>
          <div class="card-header-flex" style="margin-top:12px; padding-top:10px; border-top:1px solid #DAE8FB;">
            <strong style="font-family:'JetBrains Mono',monospace; font-size:16px; letter-spacing:1.5px;">${esc(
              ex.token
            )}</strong>
            <button class="btn btn-soft-pill btn-sm" onclick="event.stopPropagation(); acakUlangToken('${esc(
              ex.id
            )}')">Acak Token</button>
          </div>
        </div>
      `;
        })
        .join("")
    : `<p class="muted-text">Belum ada sesi ujian.</p>`;

  renderDaftarButirSoal();
}

function pilihSesiUjian(examId) {
  selectedExamId = examId;
  renderModulSoalToken();
}

function buatSesiUjianBaru() {
  const judul = document.getElementById("ex-judul").value.trim();
  const mapelId = document.getElementById("ex-mapel").value;
  const durasiMenit = Number(document.getElementById("ex-durasi").value);
  if (!judul) return showToast("Judul sesi ujian wajib diisi.", "warn");

  const token = buatTokenUnik();
  const maxNum = db.exams.reduce((max, e) => {
    const n = Number(String(e.id).replace(/\D/g, "")) || 0;
    return n > max ? n : max;
  }, 0);
  const newId = `UJN-${String(maxNum + 1).padStart(2, "0")}`;

  db.exams.push({
    id: newId,
    judul,
    mapelId,
    dosenId: currentDosen?.id || "ADMIN",
    token,
    durasiMenit,
    status: "AKTIF",
    tanggal: new Date().toISOString().split("T")[0],
  });
  selectedExamId = newId;
  saveDb();
  document.getElementById("ex-judul").value = "";
  renderModulSoalToken();
  showToast(`Sesi ujian dibuat dengan Token Unik: ${token} (AKTIF)`);
}

function toggleTokenStatus(examId) {
  const ex = db.exams.find((e) => e.id === examId);
  if (!ex) return;
  ex.status = ex.status === "AKTIF" ? "NONAKTIF" : "AKTIF";
  saveDb();
  renderModulSoalToken();
  showToast(`Status Token ${ex.token} diubah menjadi ${ex.status}.`, "info");
}

function acakUlangToken(examId) {
  const ex = db.exams.find((e) => e.id === examId);
  if (!ex) return;
  ex.token = buatTokenUnik();
  saveDb();
  renderModulSoalToken();
  showToast(`Token baru berhasil digenerate: ${ex.token}`);
}

function toggleOpsiSoalUI() {
  const tipe = document.getElementById("q-tipe").value;
  document
    .getElementById("q-pg-opsi-wrap")
    .classList.toggle("hidden", tipe !== "PG");
}

function simpanButirSoal() {
  if (!selectedExamId) {
    return showToast("Buat atau pilih sesi ujian terlebih dahulu.", "warn");
  }
  const tipe = document.getElementById("q-tipe").value;
  const bobot = Number(document.getElementById("q-bobot").value);
  const pertanyaan = document.getElementById("q-pertanyaan").value.trim();
  if (!pertanyaan)
    return showToast("Pertanyaan soal tidak boleh kosong.", "warn");
  if (bobot < 1 || bobot > 100) return showToast("Bobot harus 1–100.", "warn");

  let opsi = [];
  let kunciJawaban = null;
  if (tipe === "PG") {
    opsi = [0, 1, 2, 3].map((i) =>
      document.getElementById(`q-opsi-${i}`).value.trim()
    );
    if (opsi.some((o) => !o))
      return showToast("Semua opsi A–D wajib diisi.", "warn");
    kunciJawaban = Number(document.getElementById("q-kunci").value);
  }

  const maxId = db.questions.length
    ? Math.max(...db.questions.map((q) => q.id))
    : 0;
  db.questions.push({
    id: maxId + 1,
    ujianId: selectedExamId,
    dosenId: currentDosen?.id || "ADMIN",
    tipe,
    pertanyaan,
    opsi,
    kunciJawaban,
    bobot,
  });
  saveDb();
  document.getElementById("q-pertanyaan").value = "";
  [0, 1, 2, 3].forEach(
    (i) => (document.getElementById(`q-opsi-${i}`).value = "")
  );
  renderModulSoalToken();
  showToast(`Soal #${maxId + 1} (${tipe}, bobot ${bobot}) berhasil disimpan.`);
}

function hapusButirSoal(id) {
  db.questions = db.questions.filter((q) => q.id !== id);
  saveDb();
  renderModulSoalToken();
  showToast(`Soal #${id} dihapus.`, "info");
}

function renderDaftarButirSoal() {
  const isDosen = typeof activeStaffRole !== "undefined" && activeStaffRole === "DOSEN";
  const exams = isDosen ? getExamsDosen() : db.exams;
  const exam = exams.find((e) => e.id === selectedExamId) || exams[0];
  const list = exam ? db.questions.filter((q) => q.ujianId === exam.id) : [];
  const totalBobot = list.reduce((s, q) => s + q.bobot, 0);

  document.getElementById(
    "soal-form-header"
  ).textContent = `Tambah Butir Soal (${exam?.judul || "-"})`;
  document.getElementById(
    "daftar-soal-heading"
  ).textContent = `Daftar Butir Soal (${list.length} Butir)`;
  document.getElementById("daftar-soal-token").textContent = `Token Sesi: ${
    exam?.token || "-"
  }`;
  document.getElementById(
    "badge-total-bobot"
  ).textContent = `Total Bobot: ${totalBobot} / 100`;

  const wadah = document.getElementById("list-butir-soal");
  if (list.length === 0) {
    wadah.innerHTML = `<p class="muted-text">Belum ada butir soal untuk sesi ujian ini.</p>`;
    return;
  }

  wadah.innerHTML = list
    .map(
      (q, idx) => `
      <div style="padding:14px 16px; border-radius:16px; background:#f6f9fe; border:1px solid #DAE8FB; margin-bottom:12px;">
        <div class="card-header-flex" style="margin-bottom:8px;">
          <div>
            <span class="card-tag tag-lavender" style="margin:0;">#${
              idx + 1
            } • ${esc(q.tipe)}</span>
            <strong style="font-size:12.5px; margin-left:6px;">Bobot: ${
              q.bobot
            }</strong>
          </div>
          <button class="btn btn-white-pill btn-sm" onclick="hapusButirSoal(${
            q.id
          })">Hapus</button>
        </div>
        <p style="font-weight:600; font-size:14px; margin-bottom:8px;">${esc(
          q.pertanyaan
        )}</p>
        ${
          q.tipe === "PG"
            ? `<div class="form-grid" style="gap:6px;">
                ${q.opsi
                  .map(
                    (o, i) => `
                  <div style="font-size:12.5px; padding:6px 10px; border-radius:10px; background:${
                    i === q.kunciJawaban
                      ? "rgba(117,203,209,0.3)"
                      : "#ffffff"
                  }; border:1px solid #DAE8FB;">
                    <strong>${String.fromCharCode(65 + i)}.</strong> ${esc(o)}
                  </div>
                `
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>
    `
    )
    .join("");
}

/* ==================== MENU 4: REKAP NILAI & KOREKSI ESAI ==================== */
function renderModulRekapKoreksi() {
  const isDosen = typeof activeStaffRole !== "undefined" && activeStaffRole === "DOSEN";
  const results = isDosen ? getResultsDosen() : db.results;

  const finals = results
    .filter((r) => r.statusNilai === "FINAL")
    .map((r) => r.nilaiAkhir);
  const avg = finals.length
    ? (finals.reduce((a, b) => a + b, 0) / finals.length).toFixed(1)
    : "0";
  const max = finals.length ? Math.max(...finals) : 0;
  const min = finals.length ? Math.min(...finals) : 0;

  document.getElementById("rekap-statistik-grid").innerHTML = `
    <div class="stat-card"><span>Peserta Nilai FINAL</span><strong>${finals.length}</strong></div>
    <div class="stat-card"><span>Rata-Rata Kelas</span><strong>${avg}</strong></div>
    <div class="stat-card"><span>Nilai Tertinggi</span><strong>${max}</strong></div>
    <div class="stat-card"><span>Nilai Terendah</span><strong>${min}</strong></div>
  `;

  const tbody = document.getElementById("tbody-rekap-staff");
  tbody.innerHTML =
    results
      .map(
        (r) => `
      <tr>
        <td><strong>${esc(
          r.namaMahasiswa
        )}</strong><br/><span class="muted-text">${esc(r.nim)}</span></td>
        <td>${esc(
          r.judulUjian
        )}<br/><span class="muted-text" style="font-size:12px;">${esc(
          r.waktuSubmit
        )}</span></td>
        <td>${r.skorPG}</td>
        <td>${r.skorEsai !== null ? r.skorEsai : "-"}</td>
        <td><strong style="font-family:'JetBrains Mono',monospace; font-size:15px;">${
          r.nilaiAkhir
        }</strong></td>
        <td><span class="badge ${
          r.statusNilai === "FINAL" ? "badge-ok" : "badge-wait"
        }">${esc(r.statusNilai)}</span></td>
        <td>
          <button class="btn btn-dark-pill btn-sm" onclick="bukaPanelKoreksiEsai('${esc(
            r.id
          )}')">
            ${r.statusNilai === "FINAL" ? "Edit Nilai Esai" : "Koreksi Esai"}
          </button>
        </td>
      </tr>
    `
      )
      .join("") ||
    `<tr><td colspan="7" class="muted-text">Belum ada data hasil ujian.</td></tr>`;
}

function bukaPanelKoreksiEsai(resultId) {
  const res = db.results.find((r) => r.id === resultId);
  if (!res) return;
  const essays = db.questions.filter(
    (q) => q.ujianId === res.ujianId && q.tipe === "ESAI"
  );
  const box = document.getElementById("box-koreksi-esai-aktif");

  if (essays.length === 0) {
    res.statusNilai = "FINAL";
    saveDb();
    renderModulRekapKoreksi();
    return showToast(
      "Sesi ini tidak memiliki soal esai; status ditetapkan FINAL."
    );
  }

  box.classList.remove("hidden");
  box.innerHTML = `
    <div class="card-header-flex" style="margin-bottom:14px;">
      <div>
        <span class="card-tag tag-lavender">Koreksi Jawaban Esai</span>
        <h3>${esc(res.namaMahasiswa)} (${esc(res.nim)}) • Skor PG: ${
    res.skorPG
  }</h3>
      </div>
      <button class="btn btn-white-pill btn-sm" onclick="document.getElementById('box-koreksi-esai-aktif').classList.add('hidden')">Tutup</button>
    </div>

    ${essays
      .map(
        (q, idx) => `
      <div class="status-preview-box" style="margin-bottom:14px;">
        <div style="font-size:12px; font-weight:700; color:#3E5BA3;">Soal Esai #${
          idx + 1
        } (Maksimal Bobot: ${q.bobot})</div>
        <p style="font-weight:700; margin:4px 0 8px;">${esc(q.pertanyaan)}</p>
        <div style="background:#ffffff; padding:12px; border-radius:12px; border:1px solid #DAE8FB; margin-bottom:10px;">
          <div style="font-size:11.5px; font-weight:700; color:#3E5BA3;">Jawaban Mahasiswa:</div>
          <div>${esc(res.jawabanSiswa?.[q.id] || "(Tidak dijawab)")}</div>
        </div>
        <div class="form-group" style="max-width:220px; margin-bottom:0;">
          <label>Input Skor Esai (0–${q.bobot})</label>
          <input type="number" id="input-skor-esai-${q.id}" min="0" max="${
          q.bobot
        }" value="${res.skorEsaiDetail?.[q.id] ?? 0}" />
        </div>
      </div>
    `
      )
      .join("")}

    <button class="btn btn-dark-pill" onclick="simpanHasilKoreksiEsai('${esc(
      res.id
    )}')">Simpan &amp; Tetapkan Status FINAL</button>
  `;
  box.scrollIntoView({ behavior: "smooth" });
}

function simpanHasilKoreksiEsai(resultId) {
  const res = db.results.find((r) => r.id === resultId);
  if (!res) return;
  const essays = db.questions.filter(
    (q) => q.ujianId === res.ujianId && q.tipe === "ESAI"
  );
  let totalEsai = 0;
  const detail = {};

  for (const q of essays) {
    const val = Math.min(
      q.bobot,
      Math.max(
        0,
        Number(document.getElementById(`input-skor-esai-${q.id}`).value)
      )
    );
    detail[q.id] = val;
    totalEsai += val;
  }

  res.skorEsai = totalEsai;
  res.skorEsaiDetail = detail;
  res.nilaiAkhir = res.skorPG + totalEsai;
  res.statusNilai = "FINAL";
  saveDb();

  document.getElementById("box-koreksi-esai-aktif").classList.add("hidden");
  renderModulRekapKoreksi();
  showToast(
    `Koreksi Esai disimpan! Nilai Akhir ${res.namaMahasiswa}: ${res.nilaiAkhir} (FINAL).`
  );
}