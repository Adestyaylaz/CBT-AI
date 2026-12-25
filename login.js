/* ==================== VIEW: HALAMAN LOGIN TERPADU ====================
   Markup dirender ke #app sebelum script lain dijalankan. */
document.getElementById("app").insertAdjacentHTML("beforeend", `
  <!-- ==================== HALAMAN 1: LOGIN TERPADU ==================== -->
  <div id="landing-screen" class="login-portal-wrapper">
    <div class="login-split-card">
      <!-- Panel Kiri -->
      <div class="login-brand-panel">
        <div>
          <span id="login-role-badge" class="login-badge">
            <span class="login-badge-dot" aria-hidden="true"></span>
            <span id="login-role-badge-text">SI-CBT UPS</span>
          </span>
          <h1 id="login-brand-title">Portal Ujian &amp; Akademik Mahasiswa</h1>
          <p id="login-brand-desc">
            Akses ujian, jadwal, konfirmasi pembayaran, dan nilai dalam satu portal.
          </p>
        </div>

        <div id="landing-institusi-text" class="login-institusi-footer">
          Universitas Pancasakti Tegal - Prodi Sistem Informasi
        </div>
      </div>

      <!-- Panel Kanan -->
      <div class="login-form-panel">
        <div class="login-form-top">
          <div>
            <h2>Masuk ke Portal</h2>
            <p class="login-subtitle">Pilih peran dan masukkan kredensial Anda</p>
          </div>
        </div>

        <div class="role-switcher-tabs">
          <button type="button" class="role-switch-btn active" data-role="mahasiswa" data-action="selectLoginTab" data-arg="mahasiswa">
            <svg class="ico ico-sm" aria-hidden="true"><use href="#i-student"/></svg>
            <span>Mahasiswa</span>
          </button>
          <button type="button" class="role-switch-btn" data-role="dosen" data-action="selectLoginTab" data-arg="dosen">
            <svg class="ico ico-sm" aria-hidden="true"><use href="#i-book"/></svg>
            <span>Dosen</span>
          </button>
          <button type="button" class="role-switch-btn" data-role="admin" data-action="selectLoginTab" data-arg="admin">
            <svg class="ico ico-sm" aria-hidden="true"><use href="#i-shield"/></svg>
            <span>Admin</span>
          </button>
        </div>

        <!-- Form Login Mahasiswa -->
        <div id="form-login-mahasiswa">
          <div class="login-field">
            <label for="login-mhs-nim">Nomor Induk Mahasiswa (NIM)</label>
            <div class="login-input-wrap">
              <span class="input-icon">
                <svg class="ico" aria-hidden="true"><use href="#i-idcard"/></svg>
              </span>
              <input type="text" id="login-mhs-nim" maxlength="10" placeholder="Masukkan 10 digit NIM" />
            </div>
          </div>

          <button type="button" class="btn-login-primary" data-action="submitLoginMahasiswa">
            <span>Masuk ke Portal</span>
            <svg class="ico ico-sm" aria-hidden="true"><use href="#i-arrow-right"/></svg>
          </button>
        </div>

        <!-- Form Login Dosen -->
        <div id="form-login-dosen" class="hidden">
          <div class="login-field">
            <label for="auth-dosen-id">ID Dosen / NIDN</label>
            <div class="login-input-wrap">
              <span class="input-icon">
                <svg class="ico" aria-hidden="true"><use href="#i-user"/></svg>
              </span>
              <input type="text" id="auth-dosen-id" maxlength="10" placeholder="Masukkan ID Dosen atau NIDN" autocomplete="off" />
            </div>
          </div>

          <div class="login-field">
            <label for="auth-dosen-pin">PIN Akses Dosen</label>
            <div class="login-input-wrap">
              <span class="input-icon">
                <svg class="ico" aria-hidden="true"><use href="#i-lock"/></svg>
              </span>
              <input type="password" id="auth-dosen-pin" class="has-toggle" placeholder="Masukkan PIN Dosen" />
              <button type="button" class="toggle-eye-btn" aria-label="Lihat PIN" title="Lihat PIN" data-action="toggleInputVisibility" data-arg="auth-dosen-pin">
                <svg class="ico ico-sm" aria-hidden="true"><use href="#i-eye"/></svg>
              </button>
            </div>
          </div>

          <button type="button" class="btn-login-primary" data-action="submitLoginDosen">
            <span>Masuk ke Dashboard Dosen</span>
            <svg class="ico ico-sm" aria-hidden="true"><use href="#i-arrow-right"/></svg>
          </button>
        </div>

        <!-- Form Login Admin -->
        <div id="form-login-admin" class="hidden">
          <div class="login-field">
            <label for="auth-admin-pin">PIN Administrator Keuangan &amp; Akademik</label>
            <div class="login-input-wrap">
              <span class="input-icon">
                <svg class="ico" aria-hidden="true"><use href="#i-shield"/></svg>
              </span>
              <input type="password" id="auth-admin-pin" class="has-toggle" placeholder="Masukkan PIN Admin" />
              <button type="button" class="toggle-eye-btn" aria-label="Lihat PIN" title="Lihat PIN" data-action="toggleInputVisibility" data-arg="auth-admin-pin">
                <svg class="ico ico-sm" aria-hidden="true"><use href="#i-eye"/></svg>
              </button>
            </div>
          </div>

          <button type="button" class="btn-login-primary" data-action="submitLoginAdmin">
            <span>Masuk ke Dashboard Admin</span>
            <svg class="ico ico-sm" aria-hidden="true"><use href="#i-arrow-right"/></svg>
          </button>
        </div>

        <div class="login-help-footer">
          Kendala login? Hubungi Admin Akademik.
        </div>
      </div>
    </div>
  </div>
`);
