/* ==================== VIEW: PORTAL DOSEN & ADMIN ====================
   Markup dirender ke #app sebelum script lain dijalankan. */
document.getElementById("app").insertAdjacentHTML("beforeend", `
  <!-- ==================== PORTAL DOSEN & ADMIN ==================== -->
  <div id="staff-screen" class="workspace-wrapper hidden">
    <div id="staff-workspace" class="staff-layout">
      <!-- SIDEBAR FULL KIRI DOSEN / ADMIN -->
      <aside class="staff-sidebar">
        <div class="sidebar-top-scroll">
          <div class="brand-wordmark">
            <span>SI-CBT UPS</span>
          </div>

          <div class="staff-profile-box">
            <span id="staff-role-tag" class="card-tag tag-lavender mb-6">DOSEN</span>
            <h4 class="profile-name" id="staff-user-name">Dr. Budi Santoso, M.Kom</h4>
            <p id="staff-user-sub" class="muted-text profile-sub">ID: DSN-01 • Sistem Informasi</p>
          </div>

          <nav class="sidebar-nav">
            <button class="side-link active" id="nav-dashboard" data-action="switchStaffMenu" data-arg="dashboard">
              <span>Dashboard Utama</span>
            </button>
            <button class="side-link" id="nav-kelas" data-action="switchStaffMenu" data-arg="kelas">
              <span>Manajemen Kelas</span>
            </button>
            <button class="side-link" id="nav-siswa" data-action="switchStaffMenu" data-arg="siswa">
              <span>Data Mahasiswa &amp; Keuangan</span>
              <span id="badge-pending-bayar" class="mini-counter">0</span>
            </button>
            <button class="side-link" id="nav-mapel" data-action="switchStaffMenu" data-arg="mapel">
              <span>Jadwal &amp; Sesi Ujian</span>
            </button>
            <button class="side-link" id="nav-soal" data-action="switchStaffMenu" data-arg="soal">
              <span>Bank Soal &amp; Token</span>
            </button>
            <button class="side-link" id="nav-rekap" data-action="switchStaffMenu" data-arg="rekap">
              <span>Rekap &amp; Koreksi Esai</span>
              <span id="badge-pending-esai" class="mini-counter">0</span>
            </button>
            <button class="side-link" id="nav-pengaturan" data-action="switchStaffMenu" data-arg="pengaturan">
              <span>Pengaturan Sistem</span>
            </button>
          </nav>
        </div>

        <div class="sidebar-footer">
          <button class="btn btn-white-pill btn-sm w-full" data-action="logoutStaff">
            <svg class="ico ico-sm" aria-hidden="true"><use href="#i-arrow-left"/></svg>
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <!-- KONTEN UTAMA STAFF -->
      <div class="staff-content">
        <div class="staff-topbar">
          <div>
            <h2 id="staff-page-title">Dashboard Utama</h2>
            <p id="staff-page-institusi" class="muted-text">Universitas Pancasakti Tegal - Prodi Sistem Informasi</p>
          </div>
          <div class="btn-row">
            <span id="staff-ta-badge" class="ws-role-pill">TA 2026/2027 Ganjil</span>
          </div>
        </div>

        <!-- 1. DASHBOARD -->
        <section id="mod-dashboard" class="staff-module"></section>

        <!-- 2. MANAJEMEN KELAS -->
        <section id="mod-kelas" class="staff-module hidden">
          <div class="two-col-grid">
            <div class="glass-card h-fit">
              <h3 id="kelas-form-title" class="mb-14">Tambah Kelas Baru</h3>
              <input type="hidden" id="kelas-edit-id" />
              <div class="form-group">
                <label for="kelas-nama">Nama Kelas / Program Studi</label>
                <input type="text" id="kelas-nama" placeholder="Contoh: SI-2024-C (Sistem Informasi)" />
              </div>
              <div class="form-group">
                <label for="kelas-wali">Dosen Wali / Koordinator</label>
                <input type="text" id="kelas-wali" value="Dr. Budi Santoso, M.Kom" />
              </div>
              <div class="form-group">
                <label for="kelas-kapasitas">Kapasitas Mahasiswa</label>
                <input type="number" id="kelas-kapasitas" min="5" max="100" value="40" />
              </div>
              <div class="btn-row mt-12">
                <button class="btn btn-dark-pill" data-action="simpanKelas">Simpan Data Kelas</button>
                <button id="btn-batal-kelas" class="btn btn-white-pill hidden" data-action="resetFormKelas">Batal</button>
              </div>
            </div>

            <div id="kelas-cards-container" class="two-col-equal align-start"></div>
          </div>
        </section>

        <!-- 3. DATA MAHASISWA & KEUANGAN -->
        <section id="mod-siswa" class="staff-module hidden">
          <div class="glass-card mb-20">
            <div class="card-header-flex">
              <div>
                <h3>1. Daftarkan Peserta Baru (NIM 10 Digit)</h3>
              </div>
            </div>
            <div class="form-four-col mt-14">
              <div class="form-group">
                <label for="adm-new-nim">NIM (10 Digit)</label>
                <input type="text" id="adm-new-nim" maxlength="10" placeholder="2401010006" />
              </div>
              <div class="form-group">
                <label for="adm-new-nama">Nama Mahasiswa</label>
                <input type="text" id="adm-new-nama" placeholder="Nama Lengkap" />
              </div>
              <div class="form-group">
                <label for="adm-new-kelas">Kelas</label>
                <select id="adm-new-kelas"></select>
              </div>
              <div class="form-group">
                <label for="adm-new-nominal">Nominal Tagihan (Rp)</label>
                <input type="number" id="adm-new-nominal" value="3500000" />
              </div>
            </div>
            <button class="btn btn-dark-pill" data-action="daftarkanMahasiswaBaru">Daftarkan Peserta</button>
          </div>

          <div class="glass-card">
            <div class="card-header-flex mb-14">
              <div>
                <h3>2. Data Mahasiswa &amp; Verifikasi Keuangan</h3>
              </div>
              <div class="btn-row">
                <input class="filter-search" type="text" id="filter-siswa-search" placeholder="Cari NIM / Nama..." data-on-input="renderTabelSiswa" />
                <select class="filter-select" id="filter-siswa-status" data-on-change="renderTabelSiswa">
                  <option value="ALL">Semua Status</option>
                  <option value="LUNAS">LUNAS</option>
                  <option value="MENUNGGU">MENUNGGU</option>
                  <option value="BELUM">BELUM</option>
                  <option value="DITOLAK">DITOLAK</option>
                </select>
              </div>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>NIM &amp; Mahasiswa</th>
                    <th>Kelas</th>
                    <th>Tagihan</th>
                    <th>Bukti Bayar</th>
                    <th>Status</th>
                    <th>Verifikasi Admin</th>
                  </tr>
                </thead>
                <tbody id="tbody-siswa-keuangan"></tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- 4. JADWAL & SESI UJIAN -->
        <section id="mod-mapel" class="staff-module hidden">
          <div class="two-col-grid">
            <div class="glass-card h-fit">
              <h3 class="mb-14">Tambah Jadwal &amp; Sesi Ujian</h3>
              <div class="form-grid">
                <div class="form-group">
                  <label for="mp-kode">Kode MK</label>
                  <input type="text" id="mp-kode" placeholder="SI301" />
                </div>
                <div class="form-group">
                  <label for="mp-nama">Nama Mata Kuliah</label>
                  <input type="text" id="mp-nama" placeholder="Pemrograman Web" />
                </div>
                <div class="form-group full">
                  <label for="mp-dosen">Dosen Pengampu</label>
                  <select id="mp-dosen">
                    <option value="DSN-01">Dr. Budi Santoso, M.Kom</option>
                    <option value="DSN-02">Siti Aminah, S.Kom., M.T.</option>
                  </select>
                </div>
                <div class="form-group full">
                  <label for="mp-kelas">Kelas</label>
                  <select id="mp-kelas"></select>
                </div>
                <div class="form-group">
                  <label for="mp-hari">Hari</label>
                  <select id="mp-hari">
                    <option>Senin</option><option>Selasa</option><option>Rabu</option>
                    <option>Kamis</option><option>Jumat</option><option>Sabtu</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="mp-jam">Waktu</label>
                  <input type="text" id="mp-jam" value="08:00 - 10:30" />
                </div>
                <div class="form-group full">
                  <label for="mp-ruang">Ruang / Lab</label>
                  <input type="text" id="mp-ruang" value="Lab Komputer 1" />
                </div>
              </div>
              <button class="btn btn-dark-pill" data-action="tambahMapelJadwal">Simpan Jadwal</button>
            </div>

            <div class="glass-card h-fit">
              <h3 class="mb-14">Daftar Jadwal &amp; Sesi Ujian</h3>
              <div id="list-mapel-jadwal"></div>
            </div>
          </div>
        </section>

        <!-- 5. BANK SOAL & TOKEN UJIAN -->
        <section id="mod-soal" class="staff-module hidden">
          <div class="glass-card mb-20">
            <div class="card-header-flex mb-14">
              <div>
                <h3>Manajemen Sesi &amp; Token Ujian (Aktif / Nonaktif)</h3>
              </div>
            </div>
            <div class="form-three-col">
              <div class="form-group">
                <label for="ex-judul">Judul Sesi Ujian Baru</label>
                <input type="text" id="ex-judul" placeholder="Contoh: UAS Algoritma" />
              </div>
              <div class="form-group">
                <label for="ex-mapel">Mata Kuliah</label>
                <select id="ex-mapel"></select>
              </div>
              <div class="form-group">
                <label for="ex-durasi">Durasi (Menit)</label>
                <input type="number" id="ex-durasi" min="5" max="180" value="45" />
              </div>
            </div>
            <button class="btn btn-dark-pill" data-action="buatSesiUjianBaru">+ Generate Sesi &amp; Token Unik</button>

            <div id="grid-kartu-token" class="three-cards-grid mt-18"></div>
          </div>

          <div class="two-col-grid">
            <div class="glass-card h-fit">
              <h3 id="soal-form-header" class="mb-14">Tambah Butir Soal</h3>

              <div class="form-grid">
                <div class="form-group">
                  <label for="q-tipe">Tipe Soal</label>
                  <select id="q-tipe" data-on-change="toggleOpsiSoalUI">
                    <option value="PG">Pilihan Ganda (PG)</option>
                    <option value="ESAI">Uraian / Esai</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="q-bobot">Bobot Nilai (1–100)</label>
                  <input type="number" id="q-bobot" min="1" max="100" value="20" />
                </div>
                <div class="form-group full">
                  <label for="q-pertanyaan">Pertanyaan Soal</label>
                  <textarea id="q-pertanyaan" rows="3" placeholder="Tuliskan pertanyaan di sini..."></textarea>
                </div>
              </div>

              <div id="q-pg-opsi-wrap">
                <div class="form-grid">
                  <div class="form-group"><label>Opsi A</label><input type="text" id="q-opsi-0" /></div>
                  <div class="form-group"><label>Opsi B</label><input type="text" id="q-opsi-1" /></div>
                  <div class="form-group"><label>Opsi C</label><input type="text" id="q-opsi-2" /></div>
                  <div class="form-group"><label>Opsi D</label><input type="text" id="q-opsi-3" /></div>
                  <div class="form-group full">
                    <label for="q-kunci">Kunci Jawaban Benar</label>
                    <select id="q-kunci">
                      <option value="0">Opsi A</option>
                      <option value="1">Opsi B</option>
                      <option value="2">Opsi C</option>
                      <option value="3">Opsi D</option>
                    </select>
                  </div>
                </div>
              </div>

              <button class="btn btn-dark-pill mt-6" data-action="simpanButirSoal">+ Simpan ke Bank Soal</button>
            </div>

            <div class="glass-card h-fit">
              <div class="card-header-flex mb-14">
                <div>
                  <h3 id="daftar-soal-heading">Daftar Butir Soal</h3>
                  <p id="daftar-soal-token" class="muted-text">Token Sesi: -</p>
                </div>
                <span id="badge-total-bobot" class="badge badge-ok">Total Bobot: 0 / 100</span>
              </div>
              <div id="list-butir-soal"></div>
            </div>
          </div>
        </section>

        <!-- 6. REKAP NILAI & KOREKSI ESAI -->
        <section id="mod-rekap" class="staff-module hidden">
          <div id="rekap-statistik-grid" class="stat-grid mb-20"></div>

          <div id="box-koreksi-esai-aktif" class="glass-card hidden mb-20"></div>

          <div class="glass-card">
            <div class="card-header-flex mb-14">
              <div>
                <h3>Rekap Nilai &amp; Antrean Koreksi Jawaban Esai</h3>
              </div>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Mahasiswa</th>
                    <th>Sesi Ujian</th>
                    <th>Skor PG</th>
                    <th>Skor Esai</th>
                    <th>Nilai Akhir</th>
                    <th>Status</th>
                    <th>Aksi Koreksi</th>
                  </tr>
                </thead>
                <tbody id="tbody-rekap-staff"></tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- 7. PENGATURAN SISTEM -->
        <section id="mod-pengaturan" class="staff-module hidden">
          <div class="glass-card max-w-640">
            <h3>Pengaturan Sistem SI-CBT UPS</h3>
            <p class="muted-text mb-16">Konfigurasi identitas institusi, kebijakan validasi pembayaran, dan reset data.</p>

            <div class="form-group">
              <label for="set-institusi">Nama Institusi / Program Studi</label>
              <input type="text" id="set-institusi" />
            </div>
            <div class="form-grid">
              <div class="form-group">
                <label for="set-ta">Tahun Akademik Aktif</label>
                <input type="text" id="set-ta" />
              </div>
              <div class="form-group">
                <label for="set-pin">PIN Akses Admin Keuangan</label>
                <input type="text" id="set-pin" />
              </div>
            </div>
            <label class="opsi-choice mb-18">
              <input type="checkbox" id="set-wajib-lunas" />
              <span>Wajib Status Pembayaran <strong>LUNAS</strong> Sebelum Ujian</span>
            </label>

            <div class="btn-row justify-between">
              <button class="btn btn-white-pill" data-action="resetSemuaDataDemo">Reset Data Sistem</button>
              <button class="btn btn-dark-pill" data-action="simpanPengaturanSistem">Simpan Pengaturan</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
`);