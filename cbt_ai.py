import csv
from datetime import datetime

FILE_AKUN_DOSEN = "akun_dosen.csv"
FILE_UJIAN = "ujian.csv"
FILE_BANK_SOAL = "bank_soal.csv"
FILE_PEMBAYARAN = "pembayaran.csv"
FILE_JAWABAN_ESAI = "jawaban_esai.csv"
FILE_REKAP_NILAI = "rekap_nilai.csv"
PIN_ADMIN = "admin123"

# utf-8-sig dipakai agar karakter BOM dari Excel tidak ikut terbaca di kolom pertama
ENCODING_BACA = "utf-8-sig"
ENCODING_TULIS = "utf-8"

KOLOM_BANK_SOAL = [
    "id_soal", "id_dosen", "jenis", "pertanyaan",
    "opsi_a", "opsi_b", "opsi_c", "opsi_d", "kunci", "bobot"
]
KOLOM_UJIAN = ["token", "id_dosen", "nama_ujian", "status"]
KOLOM_PEMBAYARAN = [
    "nim", "nama", "nominal", "kode_bukti", "status", "waktu_konfirmasi"
]
KOLOM_ESAI = ["token", "nim", "id_soal", "jawaban", "skor", "catatan"]
KOLOM_REKAP = [
    "token", "nim", "nama", "poin_pg", "poin_esai",
    "total_bobot", "nilai_akhir", "predikat", "status_nilai", "waktu_selesai"
]


def ambil_nilai(baris, nama_kolom, bawaan=""):
    nilai = baris.get(nama_kolom)
    if nilai is None:
        return bawaan
    hasil = nilai.strip()
    if hasil == "":
        return bawaan
    return hasil


def berkas_sudah_berisi(nama_berkas):
    try:
        with open(nama_berkas, "r", encoding=ENCODING_BACA) as berkas:
            isi_awal = berkas.read(1)
            return isi_awal != ""
    except FileNotFoundError:
        return False


def saring_kolom(baris, daftar_kolom):
    data = {}
    for kolom in daftar_kolom:
        if kolom in baris:
            data[kolom] = baris[kolom]
        else:
            data[kolom] = ""
    return data


# --- Akun Dosen ---

def muat_akun_dosen(nama_berkas=FILE_AKUN_DOSEN):
    daftar_dosen = {}
    try:
        with open(nama_berkas, "r", newline="", encoding=ENCODING_BACA) as berkas:
            reader = csv.DictReader(berkas)
            for baris in reader:
                id_dosen = ambil_nilai(baris, "id_dosen").upper()
                if id_dosen != "":
                    daftar_dosen[id_dosen] = {
                        "id_dosen": id_dosen,
                        "nama": ambil_nilai(baris, "nama"),
                        "pin": ambil_nilai(baris, "pin"),
                    }
    except FileNotFoundError:
        print(f"Berkas {nama_berkas} belum ada.")
    return daftar_dosen


def login_dosen(daftar_dosen, maksimal_percobaan=3):
    percobaan = 0
    while percobaan < maksimal_percobaan:
        id_dosen = input("ID dosen: ").strip().upper()
        pin = input("PIN: ").strip()
        if id_dosen in daftar_dosen and daftar_dosen[id_dosen]["pin"] == pin:
            print(f"Selamat datang, {daftar_dosen[id_dosen]['nama']}.")
            return id_dosen
        percobaan += 1
        sisa = maksimal_percobaan - percobaan
        print(f"ID atau PIN salah. Sisa percobaan: {sisa}")
    print("Akses ditolak.")
    return None


# --- Bank Soal ---

def muat_bank_soal(nama_berkas=FILE_BANK_SOAL):
    bank_soal = []
    try:
        with open(nama_berkas, "r", newline="", encoding=ENCODING_BACA) as berkas:
            reader = csv.DictReader(berkas)
            for baris in reader:
                try:
                    id_soal = int(baris["id_soal"])
                    bobot = int(baris["bobot"])
                except (ValueError, KeyError, TypeError):
                    continue

                jenis = ambil_nilai(baris, "jenis", "PG").upper()
                opsi = {}
                kunci = ""
                if jenis == "PG":
                    opsi = {
                        "A": ambil_nilai(baris, "opsi_a"),
                        "B": ambil_nilai(baris, "opsi_b"),
                        "C": ambil_nilai(baris, "opsi_c"),
                        "D": ambil_nilai(baris, "opsi_d"),
                    }
                    kunci = ambil_nilai(baris, "kunci").upper()

                bank_soal.append({
                    "id_soal": id_soal,
                    "id_dosen": ambil_nilai(baris, "id_dosen").upper(),
                    "jenis": jenis,
                    "pertanyaan": ambil_nilai(baris, "pertanyaan"),
                    "opsi": opsi,
                    "kunci": kunci,
                    "bobot": bobot,
                })
    except FileNotFoundError:
        print(f"Berkas {nama_berkas} belum ada.")
    return bank_soal


def simpan_bank_soal(bank_soal, nama_berkas=FILE_BANK_SOAL):
    with open(nama_berkas, "w", newline="", encoding=ENCODING_TULIS) as berkas:
        writer = csv.DictWriter(berkas, fieldnames=KOLOM_BANK_SOAL)
        writer.writeheader()
        for soal in bank_soal:
            if soal.get("jenis") == "PG":
                opsi = soal.get("opsi", {})
                kunci = soal.get("kunci", "")
            else:
                opsi = {}
                kunci = ""

            writer.writerow({
                "id_soal": soal["id_soal"],
                "id_dosen": soal["id_dosen"],
                "jenis": soal["jenis"],
                "pertanyaan": soal["pertanyaan"],
                "opsi_a": opsi.get("A", ""),
                "opsi_b": opsi.get("B", ""),
                "opsi_c": opsi.get("C", ""),
                "opsi_d": opsi.get("D", ""),
                "kunci": kunci,
                "bobot": soal["bobot"],
            })


def buat_id_soal_baru(bank_soal):
    if len(bank_soal) == 0:
        return 1
    id_terbesar = bank_soal[0]["id_soal"]
    for soal in bank_soal:
        if soal["id_soal"] > id_terbesar:
            id_terbesar = soal["id_soal"]
    return id_terbesar + 1


def soal_milik_dosen(bank_soal, id_dosen):
    hasil = []
    for soal in bank_soal:
        if soal["id_dosen"] == id_dosen:
            hasil.append(soal)
    return hasil


def baca_bobot_valid():
    while True:
        teks = input("Bobot soal (1-100): ").strip()
        if teks.isdigit() and 1 <= int(teks) <= 100:
            return int(teks)
        print("Bobot harus bilangan bulat antara 1 sampai 100.")


def tambah_soal(bank_soal, id_dosen):
    while True:
        jenis = input("Jenis soal (PG/ESAI): ").strip().upper()
        if jenis == "PG" or jenis == "ESAI":
            break
        print("Jenis soal harus PG atau ESAI.")

    pertanyaan = ""
    while pertanyaan == "":
        pertanyaan = input("Pertanyaan: ").strip()

    opsi = {}
    kunci = ""
    if jenis == "PG":
        for huruf in ("A", "B", "C", "D"):
            teks_opsi = ""
            while teks_opsi == "":
                teks_opsi = input(f"Opsi {huruf}: ").strip()
            opsi[huruf] = teks_opsi

        while True:
            kunci = input("Kunci jawaban (A/B/C/D): ").strip().upper()
            if kunci in ("A", "B", "C", "D"):
                break
            print("Kunci harus A, B, C, atau D.")

    bobot = baca_bobot_valid()
    soal_baru = {
        "id_soal": buat_id_soal_baru(bank_soal),
        "id_dosen": id_dosen,
        "jenis": jenis,
        "pertanyaan": pertanyaan,
        "opsi": opsi,
        "kunci": kunci,
        "bobot": bobot,
    }
    bank_soal.append(soal_baru)
    print(f"Soal tersimpan dengan ID {soal_baru['id_soal']}.")


def tampilkan_soal_saya(bank_soal, id_dosen):
    milik_saya = soal_milik_dosen(bank_soal, id_dosen)
    if len(milik_saya) == 0:
        print("Belum ada soal milik Anda.")
        return

    for soal in milik_saya:
        print(f"\n[ID {soal['id_soal']}] ({soal['jenis']}) Bobot: {soal['bobot']}")
        print(f"Pertanyaan: {soal['pertanyaan']}")
        if soal["jenis"] == "PG":
            for huruf in ("A", "B", "C", "D"):
                print(f"  {huruf}. {soal['opsi'].get(huruf, '')}")
            print(f"  Kunci: {soal['kunci']}")


def ubah_soal(bank_soal, id_dosen):
    teks_id = input("Masukkan ID soal yang akan diubah: ").strip()
    if not teks_id.isdigit():
        print("Soal tidak ditemukan.")
        return

    id_target = int(teks_id)
    for soal in bank_soal:
        if soal["id_soal"] == id_target:
            if soal["id_dosen"] != id_dosen:
                print("Soal tidak ditemukan.")
                return

            pertanyaan_baru = input(f"Pertanyaan baru [{soal['pertanyaan']}]: ").strip()
            if pertanyaan_baru != "":
                soal["pertanyaan"] = pertanyaan_baru

            bobot_baru = input(f"Bobot baru (1-100) [{soal['bobot']}]: ").strip()
            if bobot_baru != "":
                if bobot_baru.isdigit() and 1 <= int(bobot_baru) <= 100:
                    soal["bobot"] = int(bobot_baru)
                else:
                    print("Bobot tidak valid, bobot lama dipertahankan.")

            if soal["jenis"] == "PG":
                for huruf in ("A", "B", "C", "D"):
                    opsi_lama = soal["opsi"].get(huruf, "")
                    opsi_baru = input(f"Opsi {huruf} [{opsi_lama}]: ").strip()
                    if opsi_baru != "":
                        soal["opsi"][huruf] = opsi_baru
                kunci_baru = input(f"Kunci A/B/C/D [{soal['kunci']}]: ").strip().upper()
                if kunci_baru in ("A", "B", "C", "D"):
                    soal["kunci"] = kunci_baru

            print("Soal berhasil diubah.")
            return

    print("Soal tidak ditemukan.")


def hapus_soal(bank_soal, id_dosen):
    teks_id = input("Masukkan ID soal yang akan dihapus: ").strip()
    if not teks_id.isdigit():
        print("Soal tidak ditemukan.")
        return

    id_target = int(teks_id)
    for indeks in range(len(bank_soal)):
        soal = bank_soal[indeks]
        if soal["id_soal"] == id_target:
            if soal["id_dosen"] != id_dosen:
                print("Soal tidak ditemukan.")
                return
            bank_soal.pop(indeks)
            print(f"Soal ID {id_target} berhasil dihapus.")
            return

    print("Soal tidak ditemukan.")


# --- Ujian & Token ---

def muat_ujian(nama_berkas=FILE_UJIAN):
    daftar_ujian = []
    try:
        with open(nama_berkas, "r", newline="", encoding=ENCODING_BACA) as berkas:
            reader = csv.DictReader(berkas)
            for baris in reader:
                token = ambil_nilai(baris, "token").upper()
                if token != "":
                    daftar_ujian.append({
                        "token": token,
                        "id_dosen": ambil_nilai(baris, "id_dosen").upper(),
                        "nama_ujian": ambil_nilai(baris, "nama_ujian"),
                        "status": ambil_nilai(baris, "status", "NONAKTIF").upper(),
                    })
    except FileNotFoundError:
        print(f"Berkas {nama_berkas} belum ada.")
    return daftar_ujian


def simpan_ujian(daftar_ujian, nama_berkas=FILE_UJIAN):
    with open(nama_berkas, "w", newline="", encoding=ENCODING_TULIS) as berkas:
        writer = csv.DictWriter(berkas, fieldnames=KOLOM_UJIAN)
        writer.writeheader()
        for ujian in daftar_ujian:
            writer.writerow(saring_kolom(ujian, KOLOM_UJIAN))


def buat_token_ujian(daftar_ujian, id_dosen):
    while True:
        token = input("Masukkan token baru (6-10 huruf/angka): ").strip().upper()
        if not (6 <= len(token) <= 10 and token.isalnum()):
            print("Token harus 6-10 karakter huruf atau angka.")
            continue

        sudah_ada = False
        for ujian in daftar_ujian:
            if ujian["token"] == token:
                sudah_ada = True
                break
        if sudah_ada:
            print("Token sudah ada. Gunakan token lain.")
            continue
        break

    nama_ujian = ""
    while nama_ujian == "":
        nama_ujian = input("Nama ujian: ").strip()

    daftar_ujian.append({
        "token": token,
        "id_dosen": id_dosen,
        "nama_ujian": nama_ujian,
        "status": "AKTIF",
    })
    print(f"Token {token} dibuat dengan status AKTIF.")


def ubah_status_ujian(daftar_ujian, id_dosen):
    milik_dosen = []
    for ujian in daftar_ujian:
        if ujian["id_dosen"] == id_dosen:
            milik_dosen.append(ujian)

    if len(milik_dosen) == 0:
        print("Anda belum memiliki token ujian.")
        return

    for ujian in milik_dosen:
        print(f"- Token: {ujian['token']} | {ujian['nama_ujian']} | Status: {ujian['status']}")

    token = input("Masukkan token yang akan diubah statusnya: ").strip().upper()
    for ujian in daftar_ujian:
        if ujian["token"] == token and ujian["id_dosen"] == id_dosen:
            if ujian["status"] == "AKTIF":
                ujian["status"] = "NONAKTIF"
            else:
                ujian["status"] = "AKTIF"
            print(f"Status token {token} sekarang: {ujian['status']}.")
            return

    print("Token tidak ditemukan pada akun Anda.")


# --- Pembayaran ---

def muat_pembayaran(nama_berkas=FILE_PEMBAYARAN):
    data_bayar = {}
    try:
        with open(nama_berkas, "r", newline="", encoding=ENCODING_BACA) as berkas:
            reader = csv.DictReader(berkas)
            for baris in reader:
                nim = ambil_nilai(baris, "nim")
                if nim != "":
                    data_bayar[nim] = {
                        "nim": nim,
                        "nama": ambil_nilai(baris, "nama"),
                        "nominal": ambil_nilai(baris, "nominal", "0"),
                        "kode_bukti": ambil_nilai(baris, "kode_bukti"),
                        "status": ambil_nilai(baris, "status", "BELUM").upper(),
                        "waktu_konfirmasi": ambil_nilai(baris, "waktu_konfirmasi"),
                    }
    except FileNotFoundError:
        print("Berkas pembayaran belum ada. Hubungi admin keuangan.")
    return data_bayar


def simpan_pembayaran(data_bayar, nama_berkas=FILE_PEMBAYARAN):
    with open(nama_berkas, "w", newline="", encoding=ENCODING_TULIS) as berkas:
        writer = csv.DictWriter(berkas, fieldnames=KOLOM_PEMBAYARAN)
        writer.writeheader()
        for nim in sorted(data_bayar.keys()):
            writer.writerow(saring_kolom(data_bayar[nim], KOLOM_PEMBAYARAN))


def daftarkan_peserta(data_bayar):
    while True:
        nim = input("NIM peserta (10 digit): ").strip()
        if nim.isdigit() and len(nim) == 10:
            break
        print("NIM harus terdiri dari tepat 10 digit angka.")

    if nim in data_bayar:
        print("NIM sudah terdaftar.")
        return

    nama = ""
    while nama == "":
        nama = input("Nama mahasiswa: ").strip()

    while True:
        nominal = input("Nominal simulasi (angka): ").strip()
        if nominal.isdigit() and int(nominal) > 0:
            break
        print("Nominal harus berupa angka positif.")

    data_bayar[nim] = {
        "nim": nim,
        "nama": nama,
        "nominal": nominal,
        "kode_bukti": "",
        "status": "BELUM",
        "waktu_konfirmasi": "",
    }
    simpan_pembayaran(data_bayar)
    print(f"Peserta {nama} ({nim}) terdaftar dengan status BELUM.")


def konfirmasi_pembayaran(data_bayar):
    nim = input("Masukkan NIM: ").strip()
    if nim not in data_bayar:
        print("NIM belum terdaftar. Hubungi admin keuangan.")
        return

    if data_bayar[nim]["status"] == "LUNAS":
        print("Pembayaran Anda sudah LUNAS. Tidak perlu konfirmasi ulang.")
        return

    while True:
        kode_bukti = input("Masukkan kode bukti bayar fiktif (misal TRX-0002): ").strip()
        if kode_bukti != "":
            break
        print("Kode bukti tidak boleh kosong.")

    data_bayar[nim]["kode_bukti"] = kode_bukti
    data_bayar[nim]["status"] = "MENUNGGU"
    data_bayar[nim]["waktu_konfirmasi"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    simpan_pembayaran(data_bayar)
    print("Konfirmasi pembayaran tersimpan. Status sekarang: MENUNGGU.")


def verifikasi_pembayaran(data_bayar):
    menunggu = []
    for data in data_bayar.values():
        if data["status"] == "MENUNGGU":
            menunggu.append(data)

    if len(menunggu) == 0:
        print("Tidak ada pembayaran berstatus MENUNGGU.")
        return

    for m in menunggu:
        print(
            f"- NIM: {m['nim']} | Nama: {m['nama']} | Nominal: {m['nominal']} "
            f"| Bukti: {m['kode_bukti']} | Waktu: {m['waktu_konfirmasi']}"
        )

    nim = input("Masukkan NIM yang akan diverifikasi: ").strip()
    if nim not in data_bayar:
        print("NIM tidak ditemukan.")
        return

    if data_bayar[nim]["status"] != "MENUNGGU":
        print("NIM tersebut tidak berstatus MENUNGGU, tidak dapat diverifikasi.")
        return

    while True:
        keputusan = input("Pilih status verifikasi (LUNAS / DITOLAK): ").strip().upper()
        if keputusan == "LUNAS" or keputusan == "DITOLAK":
            break
        print("Pilihan harus LUNAS atau DITOLAK.")

    data_bayar[nim]["status"] = keputusan
    simpan_pembayaran(data_bayar)
    print(f"Pembayaran {nim} diperbarui menjadi {keputusan}.")


def cek_izin_ujian(nim, data_bayar):
    if nim not in data_bayar:
        return False, "NIM belum terdaftar, hubungi admin keuangan."

    status = data_bayar[nim]["status"].upper()
    if status == "LUNAS":
        return True, "Pembayaran terverifikasi LUNAS. Silakan masukkan token ujian."
    elif status == "MENUNGGU":
        return False, "Status pembayaran MENUNGGU verifikasi admin. Konfirmasi telah tercatat."
    elif status == "DITOLAK":
        return False, "Status pembayaran DITOLAK. Silakan konfirmasi pembayaran ulang."
    else:
        return False, "Status pembayaran BELUM. Silakan bayar dan konfirmasi terlebih dahulu."


# --- Pengerjaan Soal & Penilaian ---

def muat_jawaban_esai(nama_berkas=FILE_JAWABAN_ESAI):
    daftar = []
    try:
        with open(nama_berkas, "r", newline="", encoding=ENCODING_BACA) as berkas:
            reader = csv.DictReader(berkas)
            for baris in reader:
                daftar.append(baris)
    except FileNotFoundError:
        pass
    return daftar


def simpan_jawaban_esai(jawaban_baru, nama_berkas=FILE_JAWABAN_ESAI):
    ada_isi = berkas_sudah_berisi(nama_berkas)
    with open(nama_berkas, "a", newline="", encoding=ENCODING_TULIS) as berkas:
        writer = csv.DictWriter(berkas, fieldnames=KOLOM_ESAI)
        if not ada_isi:
            writer.writeheader()
        for item in jawaban_baru:
            writer.writerow(saring_kolom(item, KOLOM_ESAI))


def tulis_ulang_jawaban_esai(semua_jawaban, nama_berkas=FILE_JAWABAN_ESAI):
    with open(nama_berkas, "w", newline="", encoding=ENCODING_TULIS) as berkas:
        writer = csv.DictWriter(berkas, fieldnames=KOLOM_ESAI)
        writer.writeheader()
        for item in semua_jawaban:
            writer.writerow(saring_kolom(item, KOLOM_ESAI))


def muat_rekap_nilai(nama_berkas=FILE_REKAP_NILAI):
    rekap = []
    try:
        with open(nama_berkas, "r", newline="", encoding=ENCODING_BACA) as berkas:
            reader = csv.DictReader(berkas)
            for baris in reader:
                rekap.append(baris)
    except FileNotFoundError:
        pass
    return rekap


def simpan_rekap_baru(baris_rekap, nama_berkas=FILE_REKAP_NILAI):
    ada_isi = berkas_sudah_berisi(nama_berkas)
    with open(nama_berkas, "a", newline="", encoding=ENCODING_TULIS) as berkas:
        writer = csv.DictWriter(berkas, fieldnames=KOLOM_REKAP)
        if not ada_isi:
            writer.writeheader()
        writer.writerow(saring_kolom(baris_rekap, KOLOM_REKAP))


def perbarui_rekap(
    token, nim, poin_pg, poin_esai, total_bobot, nilai_akhir,
    predikat, status_nilai, nama_berkas=FILE_REKAP_NILAI
):
    semua_baris = muat_rekap_nilai(nama_berkas)
    for baris in semua_baris:
        token_baris = ambil_nilai(baris, "token").upper()
        nim_baris = ambil_nilai(baris, "nim")
        if token_baris == token and nim_baris == nim:
            baris["poin_pg"] = str(poin_pg)
            baris["poin_esai"] = str(poin_esai)
            baris["total_bobot"] = str(total_bobot)
            baris["nilai_akhir"] = f"{nilai_akhir:.2f}"
            baris["predikat"] = predikat
            baris["status_nilai"] = status_nilai

    with open(nama_berkas, "w", newline="", encoding=ENCODING_TULIS) as berkas:
        writer = csv.DictWriter(berkas, fieldnames=KOLOM_REKAP)
        writer.writeheader()
        for baris in semua_baris:
            writer.writerow(saring_kolom(baris, KOLOM_REKAP))


def tentukan_predikat(nilai_akhir):
    if nilai_akhir >= 85:
        return "Sangat Baik"
    elif nilai_akhir >= 70:
        return "Baik"
    elif nilai_akhir >= 60:
        return "Cukup"
    else:
        return "Perlu Perbaikan"


def hitung_nilai_akhir(poin_pg, poin_esai, total_bobot):
    if total_bobot <= 0:
        return 0.0
    return ((poin_pg + poin_esai) / total_bobot) * 100.0


def baca_skor_esai(bobot):
    while True:
        teks = input(f"Skor (0-{bobot}): ").strip()
        if teks.isdigit() and 0 <= int(teks) <= bobot:
            return int(teks)
        print(f"Skor harus bilangan bulat dari 0 sampai {bobot}.")


def jalankan_sesi_ujian(nim, data_bayar, daftar_ujian, bank_soal):
    boleh, pesan = cek_izin_ujian(nim, data_bayar)
    print(pesan)
    if not boleh:
        return

    rekap_lama = muat_rekap_nilai()
    percobaan = 0
    ujian_terpilih = None

    while percobaan < 3:
        token = input("Masukkan token ujian: ").strip().upper()
        cocok = None
        for ujian in daftar_ujian:
            if ujian["token"] == token:
                cocok = ujian
                break

        if cocok is not None and cocok["status"] == "AKTIF":
            sudah_ikut = False
            for r in rekap_lama:
                nim_rekap = ambil_nilai(r, "nim")
                token_rekap = ambil_nilai(r, "token").upper()
                if nim_rekap == nim and token_rekap == token:
                    sudah_ikut = True
                    break

            if sudah_ikut:
                print("Anda sudah pernah mengerjakan ujian dengan token ini.")
                return
            ujian_terpilih = cocok
            break

        percobaan += 1
        sisa = 3 - percobaan
        if cocok is not None and cocok["status"] != "AKTIF":
            print(f"Ujian berstatus {cocok['status']}. Sisa percobaan: {sisa}")
        else:
            print(f"Token tidak valid. Sisa percobaan: {sisa}")

    if ujian_terpilih is None:
        print("Akses ditolak.")
        return

    soal_ujian = soal_milik_dosen(bank_soal, ujian_terpilih["id_dosen"])
    if len(soal_ujian) == 0:
        print("Belum ada soal pada ujian ini.")
        return

    total_bobot = 0
    for soal in soal_ujian:
        total_bobot += soal["bobot"]

    poin_pg = 0
    jawaban_esai_baru = []
    ada_esai = False

    print(f"\n=== Mulai Ujian: {ujian_terpilih['nama_ujian']} ===")
    nomor = 1
    for soal in soal_ujian:
        print(f"\nSoal {nomor} (Bobot {soal['bobot']}): {soal['pertanyaan']}")
        if soal["jenis"] == "PG":
            for huruf in ("A", "B", "C", "D"):
                print(f"  {huruf}. {soal['opsi'].get(huruf, '')}")
            while True:
                jawab = input("Jawaban (A/B/C/D): ").strip().upper()
                if jawab in ("A", "B", "C", "D"):
                    break
                print("Masukkan A, B, C, atau D.")
            if jawab == soal["kunci"]:
                poin_pg += soal["bobot"]
        else:
            ada_esai = True
            while True:
                jawab_esai = input("Jawaban esai: ").strip()
                if jawab_esai != "":
                    break
                print("Jawaban esai tidak boleh kosong.")
            jawaban_esai_baru.append({
                "token": ujian_terpilih["token"],
                "nim": nim,
                "id_soal": str(soal["id_soal"]),
                "jawaban": jawab_esai,
                "skor": "",
                "catatan": "",
            })
        nomor += 1

    waktu_selesai = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    nama_mhs = data_bayar[nim]["nama"]

    if ada_esai:
        status_nilai = "MENUNGGU KOREKSI"
        nilai_str = ""
        predikat_str = ""
        poin_esai_str = ""
        print(f"\nSkor PG sementara: {poin_pg}. Nilai sedang dikoreksi dosen.")
    else:
        status_nilai = "FINAL"
        nilai_akhir = hitung_nilai_akhir(poin_pg, 0, total_bobot)
        predikat = tentukan_predikat(nilai_akhir)
        nilai_str = f"{nilai_akhir:.2f}"
        predikat_str = predikat
        poin_esai_str = "0"
        print(f"\nUjian selesai! Nilai akhir: {nilai_str} ({predikat}) [FINAL].")

    if len(jawaban_esai_baru) > 0:
        simpan_jawaban_esai(jawaban_esai_baru)

    simpan_rekap_baru({
        "token": ujian_terpilih["token"],
        "nim": nim,
        "nama": nama_mhs,
        "poin_pg": str(poin_pg),
        "poin_esai": poin_esai_str,
        "total_bobot": str(total_bobot),
        "nilai_akhir": nilai_str,
        "predikat": predikat_str,
        "status_nilai": status_nilai,
        "waktu_selesai": waktu_selesai,
    })


def koreksi_esai_dosen(id_dosen, daftar_ujian, bank_soal):
    token_milik_dosen = []
    for ujian in daftar_ujian:
        if ujian["id_dosen"] == id_dosen and ujian["token"] not in token_milik_dosen:
            token_milik_dosen.append(ujian["token"])

    semua_esai = muat_jawaban_esai()
    belum_dinilai = []
    for item in semua_esai:
        token_item = ambil_nilai(item, "token").upper()
        skor_item = ambil_nilai(item, "skor")
        if token_item in token_milik_dosen and skor_item == "":
            belum_dinilai.append(item)

    if len(belum_dinilai) == 0:
        print("Tidak ada jawaban esai yang menunggu koreksi.")
        return

    peta_soal = {}
    for soal in bank_soal:
        peta_soal[soal["id_soal"]] = soal

    pasangan_terkoreksi = []
    for item in belum_dinilai:
        id_soal_txt = ambil_nilai(item, "id_soal")
        if id_soal_txt.isdigit():
            id_soal_int = int(id_soal_txt)
        else:
            id_soal_int = -1

        soal = peta_soal.get(id_soal_int)
        if soal is not None:
            bobot = soal["bobot"]
            pertanyaan = soal["pertanyaan"]
        else:
            bobot = 10
            pertanyaan = "(Soal tidak ditemukan)"

        print(
            f"\n--- Koreksi Esai (Token: {item['token']} | "
            f"NIM: {item['nim']} | Soal #{item['id_soal']}) ---"
        )
        print(f"Pertanyaan: {pertanyaan}")
        print(f"Jawaban: {item['jawaban']}")
        skor = baca_skor_esai(bobot)
        catatan = input("Catatan singkat dosen: ").strip()

        item["skor"] = str(skor)
        item["catatan"] = catatan

        pasangan = (ambil_nilai(item, "token").upper(), ambil_nilai(item, "nim"))
        if pasangan not in pasangan_terkoreksi:
            pasangan_terkoreksi.append(pasangan)

    tulis_ulang_jawaban_esai(semua_esai)

    semua_esai_terbaru = muat_jawaban_esai()
    rekap_saat_ini = muat_rekap_nilai()

    for token_cek, nim_cek in pasangan_terkoreksi:
        masih_ada_belum = False
        poin_esai_total = 0

        for x in semua_esai_terbaru:
            token_x = ambil_nilai(x, "token").upper()
            nim_x = ambil_nilai(x, "nim")
            if token_x == token_cek and nim_x == nim_cek:
                skor_x = ambil_nilai(x, "skor")
                if skor_x == "":
                    masih_ada_belum = True
                elif skor_x.isdigit():
                    poin_esai_total += int(skor_x)

        if masih_ada_belum:
            continue

        baris_r = None
        for r in rekap_saat_ini:
            token_r = ambil_nilai(r, "token").upper()
            nim_r = ambil_nilai(r, "nim")
            if token_r == token_cek and nim_r == nim_cek:
                baris_r = r
                break

        if baris_r is not None:
            poin_pg_txt = ambil_nilai(baris_r, "poin_pg")
            total_txt = ambil_nilai(baris_r, "total_bobot")

            if poin_pg_txt.isdigit():
                poin_pg = int(poin_pg_txt)
            else:
                poin_pg = 0

            if total_txt.isdigit():
                total_bobot = int(total_txt)
            else:
                total_bobot = 0

            nilai_akhir = hitung_nilai_akhir(poin_pg, poin_esai_total, total_bobot)
            predikat = tentukan_predikat(nilai_akhir)
            perbarui_rekap(
                token_cek, nim_cek, poin_pg, poin_esai_total,
                total_bobot, nilai_akhir, predikat, "FINAL"
            )
            print(
                f"Rekap NIM {nim_cek} diperbarui menjadi FINAL "
                f"(Nilai: {nilai_akhir:.2f}, {predikat})."
            )


def tampilkan_statistik_kelas(id_dosen, daftar_ujian):
    token_milik_dosen = []
    for ujian in daftar_ujian:
        if ujian["id_dosen"] == id_dosen and ujian["token"] not in token_milik_dosen:
            token_milik_dosen.append(ujian["token"])

    final_list = []
    for r in muat_rekap_nilai():
        token_r = ambil_nilai(r, "token").upper()
        if token_r not in token_milik_dosen:
            continue
        status_r = ambil_nilai(r, "status_nilai").upper()
        if status_r == "FINAL":
            try:
                final_list.append(float(r["nilai_akhir"]))
            except (ValueError, KeyError, TypeError):
                pass

    if len(final_list) == 0:
        print("Belum ada nilai berstatus FINAL untuk ujian Anda.")
        return

    total_nilai = 0.0
    tertinggi = final_list[0]
    terendah = final_list[0]
    for nilai in final_list:
        total_nilai += nilai
        if nilai > tertinggi:
            tertinggi = nilai
        if nilai < terendah:
            terendah = nilai

    rata_rata = total_nilai / len(final_list)
    print("\n=== Statistik Kelas (Status FINAL) ===")
    print(f"Jumlah nilai FINAL : {len(final_list)}")
    print(f"Rata-rata kelas    : {rata_rata:.2f}")
    print(f"Nilai tertinggi    : {tertinggi:.2f}")
    print(f"Nilai terendah     : {terendah:.2f}")


def lihat_nilai_mahasiswa():
    nim = input("Masukkan NIM: ").strip()
    daftar = []
    for r in muat_rekap_nilai():
        if ambil_nilai(r, "nim") == nim:
            daftar.append(r)

    if len(daftar) == 0:
        print("Belum ada data nilai untuk NIM tersebut.")
        return

    for r in daftar:
        status = ambil_nilai(r, "status_nilai").upper()
        print(
            f"\nUjian: {r.get('token')} | Selesai: {r.get('waktu_selesai')} "
            f"| Status: {status}"
        )
        if status == "FINAL":
            print(f"Nilai Akhir: {r.get('nilai_akhir')} | Predikat: {r.get('predikat')}")
        else:
            print(f"Poin PG sementara: {r.get('poin_pg')} | Nilai sedang dikoreksi dosen.")


# --- Menu ---

def menu_mahasiswa(data_bayar, daftar_ujian, bank_soal):
    while True:
        print("\n=== Menu Mahasiswa ===")
        print("1. Konfirmasi pembayaran")
        print("2. Mulai ujian")
        print("3. Lihat nilai")
        print("4. Kembali")
        pilihan = input("Pilih menu: ").strip()

        if pilihan == "1":
            konfirmasi_pembayaran(data_bayar)
        elif pilihan == "2":
            nim = input("Masukkan NIM: ").strip()
            jalankan_sesi_ujian(nim, data_bayar, daftar_ujian, bank_soal)
        elif pilihan == "3":
            lihat_nilai_mahasiswa()
        elif pilihan == "4":
            break
        else:
            print("Pilihan tidak valid.")


def menu_dosen(daftar_dosen, daftar_ujian, bank_soal):
    id_dosen = login_dosen(daftar_dosen)
    if id_dosen is None:
        return

    while True:
        print(f"\n=== Menu Dosen ({daftar_dosen[id_dosen]['nama']}) ===")
        print("1. Tambah soal")
        print("2. Lihat soal saya")
        print("3. Ubah soal")
        print("4. Hapus soal")
        print("5. Buat token ujian")
        print("6. Aktifkan/nonaktifkan ujian")
        print("7. Koreksi jawaban esai")
        print("8. Statistik kelas")
        print("9. Simpan dan keluar")
        pilihan = input("Pilih menu: ").strip()

        if pilihan == "1":
            tambah_soal(bank_soal, id_dosen)
            simpan_bank_soal(bank_soal)
        elif pilihan == "2":
            tampilkan_soal_saya(bank_soal, id_dosen)
        elif pilihan == "3":
            ubah_soal(bank_soal, id_dosen)
            simpan_bank_soal(bank_soal)
        elif pilihan == "4":
            hapus_soal(bank_soal, id_dosen)
            simpan_bank_soal(bank_soal)
        elif pilihan == "5":
            buat_token_ujian(daftar_ujian, id_dosen)
            simpan_ujian(daftar_ujian)
        elif pilihan == "6":
            ubah_status_ujian(daftar_ujian, id_dosen)
            simpan_ujian(daftar_ujian)
        elif pilihan == "7":
            koreksi_esai_dosen(id_dosen, daftar_ujian, bank_soal)
        elif pilihan == "8":
            tampilkan_statistik_kelas(id_dosen, daftar_ujian)
        elif pilihan == "9":
            simpan_bank_soal(bank_soal)
            simpan_ujian(daftar_ujian)
            print("Data soal dan ujian disimpan.")
            break
        else:
            print("Pilihan tidak valid.")


def menu_admin(data_bayar):
    pin = input("Masukkan PIN Admin Keuangan: ").strip()
    if pin != PIN_ADMIN:
        print("PIN admin salah.")
        return

    while True:
        print("\n=== Menu Admin Keuangan ===")
        print("1. Daftarkan peserta")
        print("2. Lihat data pembayaran")
        print("3. Verifikasi pembayaran")
        print("4. Kembali")
        pilihan = input("Pilih menu: ").strip()

        if pilihan == "1":
            daftarkan_peserta(data_bayar)
        elif pilihan == "2":
            if len(data_bayar) == 0:
                print("Belum ada data pembayaran.")
            for m in data_bayar.values():
                if m["kode_bukti"] != "":
                    bukti = m["kode_bukti"]
                else:
                    bukti = "-"
                print(
                    f"- {m['nim']} | {m['nama']} | Nominal: {m['nominal']} "
                    f"| Bukti: {bukti} | Status: {m['status']}"
                )
        elif pilihan == "3":
            verifikasi_pembayaran(data_bayar)
        elif pilihan == "4":
            break
        else:
            print("Pilihan tidak valid.")


def menu_utama():
    daftar_dosen = muat_akun_dosen()
    daftar_ujian = muat_ujian()
    bank_soal = muat_bank_soal()
    data_bayar = muat_pembayaran()

    pilihan = ""
    while pilihan != "4":
        print("\n=== CBT-AI ===")
        print("1. Mahasiswa")
        print("2. Dosen")
        print("3. Admin Keuangan")
        print("4. Keluar")
        pilihan = input("Pilih peran: ").strip()

        if pilihan == "1":
            menu_mahasiswa(data_bayar, daftar_ujian, bank_soal)
        elif pilihan == "2":
            menu_dosen(daftar_dosen, daftar_ujian, bank_soal)
        elif pilihan == "3":
            menu_admin(data_bayar)
        elif pilihan != "4":
            print("Pilihan tidak valid.")


if __name__ == "__main__":
    try:
        menu_utama()
    except (KeyboardInterrupt, EOFError):
        print("\nProgram dihentikan.")