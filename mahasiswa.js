/* ==================== VIEW: PORTAL MAHASISWA ====================
   Markup dirender ke #app sebelum script lain dijalankan. */
document.getElementById("app").insertAdjacentHTML("beforeend", `
  <!-- ==================== PORTAL MAHASISWA ==================== -->
  <div id="student-screen" class="workspace-wrapper hidden">
    <div class="staff-layout">
      <!-- SIDEBAR FULL KIRI MAHASISWA -->
      <aside class="staff-sidebar">
        <div class="sidebar-top-scroll">
          <div class="brand-wordmark">
            <span>SI-CBT UPS</span>
          </div>

          <div class="staff-profile-box">
            <span class="card-tag tag-lavender mb-6">MAHASISWA</span>
            <h4 class="profile-name" id="mhs-sidebar-name">Rizky Pratama Wijaya</h4>
            <p id="mhs-sidebar-nim" class="muted-text profile-nim">NIM: 2401010001</p>
          </div>

          <nav id="mhs-sidebar-nav" class="sidebar-nav">
            <button class="side-link active" id="mhs-nav-MENU" data-action="setStudentStep" data-arg="MENU">
              <span>Dashboard Utama</span>
            </button>
            <button class="side-link" id="mhs-nav-KONFIRMASI" data-action="setStudentStep" data-arg="KONFIRMASI">
              <span>Konfirmasi Bayar</span>
              <span id="mhs-badge-status-bayar" class="mini-counter hidden"></span>
            </button>
            <button class="side-link" id="mhs-nav-TOKEN_CHECK" data-action="setStudentStep" data-arg="TOKEN_CHECK">
              <span>Mulai Ujian CBT</span>
            </button>
            <button class="side-link" id="mhs-nav-NILAI" data-action="setStudentStep" data-arg="NILAI">
              <span>Rekap Nilai Saya</span>
              <span id="mhs-badge-jml-nilai" class="mini-counter hidden">0</span>
            </button>
          </nav>
        </div>

        <div id="mhs-sidebar-footer" class="sidebar-footer">
          <button class="btn btn-white-pill btn-sm w-full" data-action="kembaliKeBeranda">
            <svg class="ico ico-sm" aria-hidden="true"><use href="#i-arrow-left"/></svg>
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <!-- KONTEN UTAMA MAHASISWA -->
      <div class="staff-content">
        <div class="staff-topbar">
          <div>
            <h2 id="mhs-page-title">Dashboard Utama</h2>
            <p id="mhs-page-institusi" class="muted-text">Universitas Pancasakti Tegal - Prodi Sistem Informasi</p>
          </div>
          <div class="btn-row">
            <span id="mhs-ta-badge" class="ws-role-pill">TA 2026/2027 Ganjil</span>
          </div>
        </div>

        <!-- 1. DASHBOARD UTAMA MAHASISWA -->
        <section id="mhs-step-menu">
          <div id="mhs-dashboard-stats" class="stat-grid mb-20"></div>
          <div id="mhs-dashboard-schedule-grid" class="two-col-grid"></div>
        </section>

        <!-- 2. KONFIRMASI PEMBAYARAN (UPLOAD FILE BUKTI TRANSFER) -->
        <section id="mhs-step-konfirmasi" class="hidden">
          <div class="glass-card max-w-720 center-card">
            <h3 class="mb-6">Konfirmasi Pembayaran Ujian</h3>
            <p class="muted-text mb-16">Status wajib <strong>LUNAS</strong> agar dapat mengikuti ujian berbasis komputer.</p>

            <div id="mhs-konf-preview" class="status-preview-box mb-18"></div>

            <div class="form-group">
              <label for="mhs-konf-file">Unggah File Bukti Transfer (JPG, PNG, atau PDF • Maks. 2 MB)</label>
              <label
                for="mhs-konf-file"
                class="file-upload-box"
                id="mhs-upload-dropzone"
                              
              >
                <svg class="ico ico-lg" aria-hidden="true"><use href="#i-upload"/></svg>
                <strong id="mhs-upload-filename">Klik atau seret (drag &amp; drop) file bukti pembayaran ke sini</strong>
                <span class="muted-text text-12">Format didukung: .jpg, .jpeg, .png, .pdf</span>
                <input type="file" id="mhs-konf-file" accept=".jpg,.jpeg,.png,.pdf" class="hidden" />
              </label>
            </div>

            <!-- Pratinjau File Sebelum Dikirim -->
            <div id="mhs-file-preview-wrap" class="hidden file-preview-wrap">
              <img class="preview-img" id="mhs-file-preview-img" alt="Pratinjau Bukti Transfer" />
              <div id="mhs-file-preview-pdf" class="muted-text preview-pdf"></div>
              <button type="button" class="btn btn-white-pill btn-sm mt-10" data-action="hapusFileTerpilih">
                Ganti / Hapus File
              </button>
            </div>

            <div class="form-group mt-14">
              <label for="mhs-konf-catatan">Nomor Referensi / Catatan Transfer (Opsional)</label>
              <input type="text" id="mhs-konf-catatan" placeholder="Contoh: Transfer via BRImo a.n. Rizky Pratama" />
            </div>

            <div class="btn-row mt-18">
              <button class="btn btn-dark-pill" data-action="submitKonfirmasiBayarMhs">Kirim Bukti Pembayaran</button>
              <button class="btn btn-white-pill" data-action="setStudentStep" data-arg="MENU">
                <svg class="ico ico-sm" aria-hidden="true"><use href="#i-arrow-left"/></svg>
                <span>Kembali ke Dashboard</span>
              </button>
            </div>
          </div>
        </section>

        <!-- 3. INPUT TOKEN UJIAN (OTOMATIS VALIDASI STATUS LUNAS) -->
        <section id="mhs-step-token" class="hidden">
          <div class="glass-card max-w-720 center-card">
            <h3 class="mb-6">Masukkan Token Sesi Ujian</h3>
           
            <div id="mhs-token-peserta-info" class="status-preview-box mb-18"></div>

            <div id="mhs-token-form-wrap">
              <div class="form-group">
                <label for="mhs-input-token">Kode Token Ujian</label>
                <input class="token-input" type="text" id="mhs-input-token" placeholder="Masukkan kode token sesi" />
              </div>

              <p class="token-attempt-msg" id="mhs-token-attempt-msg"></p>

              <div class="btn-row mt-18">
                <button class="btn btn-dark-pill" data-action="validasiTokenUjianMhs">Mulai Kerjakan Ujian</button>
                <button class="btn btn-white-pill" data-action="setStudentStep" data-arg="MENU">Batal</button>
              </div>
            </div>
          </div>
        </section>

        <!-- 4. RUANG UJIAN CBT -->
        <section id="mhs-step-cbt" class="hidden"></section>

        <!-- 5. HASIL SUBMIT UJIAN -->
        <section id="mhs-step-hasil" class="hidden"></section>

        <!-- 6. REKAP NILAI MAHASISWA -->
        <section id="mhs-step-nilai" class="hidden">
          <div class="glass-card">
            <div class="card-header-flex mb-16">
              <div>
                <h3>Rekap Nilai &amp; Status Koreksi Ujian</h3>
                <p class="muted-text">Nilai sesi dengan soal Esai akan berstatus <strong>MENUNGGU KOREKSI</strong> hingga dinilai Dosen.</p>
              </div>
            </div>
            <div id="mhs-rekap-nilai-list"></div>
          </div>
        </section>
      </div>
    </div>
  </div>
`);
