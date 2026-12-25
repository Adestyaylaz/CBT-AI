/* ==================== PENGIKAT EVENT ====================
   Menghubungkan atribut data-* di index.html ke fungsi global di file js lain.
   - data-action="namaFungsi"     -> dijalankan saat diklik
   - data-on-input / data-on-change -> dijalankan saat input / change
   - data-arg="nilai"             -> argumen pertama fungsi
   Fungsi dipanggil sebagai fn(arg, elemen, event). */
function jalankanAksi(nama, arg, el, ev) {
  const fn = window[nama];
  if (typeof fn === "function") fn(arg, el, ev);
}

function pasangDelegasi(jenisEvent, atribut) {
  document.addEventListener(jenisEvent, (ev) => {
    const el = ev.target.closest(`[${atribut}]`);
    if (el) jalankanAksi(el.getAttribute(atribut), el.dataset.arg, el, ev);
  });
}

pasangDelegasi("click", "data-action");
pasangDelegasi("input", "data-on-input");
pasangDelegasi("change", "data-on-change");

/* Area unggah bukti pembayaran (drag & drop) */
const dropzone = document.getElementById("mhs-upload-dropzone");
if (dropzone) {
  dropzone.addEventListener("dragover", handleDragOverUpload);
  dropzone.addEventListener("dragleave", handleDragLeaveUpload);
  dropzone.addEventListener("drop", handleDropUpload);
}
document
  .getElementById("mhs-konf-file")
  ?.addEventListener("change", handleFileBuktiBayar);

/* Modal bukti transfer: tutup saat klik area gelap di luar kartu */
document.getElementById("modal-bukti-admin")?.addEventListener("click", (ev) => {
  if (ev.target === ev.currentTarget) tutupModalBuktiAdmin();
});
