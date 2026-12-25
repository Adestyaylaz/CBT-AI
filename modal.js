/* ==================== VIEW: MODAL PRATINJAU BUKTI TRANSFER ====================
   Markup dirender ke #app sebelum script lain dijalankan. */
document.getElementById("app").insertAdjacentHTML("beforeend", `
  <!-- MODAL PRATINJAU BUKTI TRANSFER UNTUK ADMIN -->
  <div id="modal-bukti-admin" class="modal-backdrop hidden">
    <div class="glass-card max-w-640 modal-card">
      <div class="card-header-flex mb-14">
        <div>
          <span class="card-tag tag-gold mb-4">Verifikasi Bukti Pembayaran</span>
          <h3 id="modal-bukti-title">Bukti Transfer Mahasiswa</h3>
        </div>
        <button class="btn btn-white-pill btn-sm" data-action="tutupModalBuktiAdmin">Tutup</button>
      </div>
      <div class="modal-body" id="modal-bukti-body"></div>
    </div>
  </div>
`);
