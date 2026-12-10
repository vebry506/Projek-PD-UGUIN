/* ====== KONFIGURASI ======
   Isi API_URL dengan URL Web App Google Apps Script (lihat Code.gs).
   Jika dikosongkan, aplikasi berjalan mode DEMO (data di browser). */
const API_URL = "";

const rp = n => "Rp " + (Number(n) || 0).toLocaleString("id-ID");
const $ = s => document.querySelector(s);
const today = () => new Date().toISOString().slice(0, 10);

/* ====== DEFINISI MODUL (nama sheet = nama tab di Google Sheets) ====== */
const M = {
  Transaksi: { sec: "transaksi", title: "Transaksi Masuk / Keluar", f: [
    { k: "Tanggal", t: "date" }, { k: "NoBukti" }, { k: "Keterangan" },
    { k: "Jenis", t: "select", o: ["Masuk", "Keluar"] },
    { k: "Kategori", t: "select", o: ["Penjualan", "Pembelian stok", "Gaji", "BBM", "Bongkar muat", "Operasional", "Piutang", "Lainnya"] },
    { k: "Jumlah", t: "number", rp: 1 }] },
  Stok: { sec: "stok", title: "Stok Barang", f: [
    { k: "Kode" }, { k: "Nama" }, { k: "Satuan", t: "select", o: ["m³", "batang", "lembar", "pcs", "sak"] },
    { k: "Stok", t: "number" }, { k: "StokMin", t: "number" },
    { k: "HargaBeli", t: "number", rp: 1 }, { k: "HargaJual", t: "number", rp: 1 }] },
  Karyawan: { sec: "karyawan", title: "Data Karyawan", f: [
    { k: "Nama" }, { k: "Jabatan" }, { k: "Telp" }, { k: "TglMasuk", t: "date" },
    { k: "GajiPokok", t: "number", rp: 1 }, { k: "Status", t: "select", o: ["Aktif", "Cuti", "Nonaktif"] }] },
  Gaji: { sec: "gaji", title: "Catatan Penggajian", f: [
    { k: "Periode", t: "month" }, { k: "Karyawan", t: "select", o: () => data.Karyawan.map(x => x.Nama) },
    { k: "Pokok", t: "number", rp: 1 }, { k: "Tunjangan", t: "number", rp: 1 }, { k: "Potongan", t: "number", rp: 1 },
    { k: "Total", t: "calc", rp: 1, fn: r => (+r.Pokok || 0) + (+r.Tunjangan || 0) - (+r.Potongan || 0) },
    { k: "Status", t: "select", o: ["Belum dibayar", "Dibayar"] }] },
  Medsos: { sec: "medsos", title: "Konten Media Sosial", f: [
    { k: "Tanggal", t: "date" }, { k: "Platform", t: "select", o: ["Instagram", "Facebook", "TikTok", "WhatsApp", "Tokopedia", "Shopee"] },
    { k: "Judul" }, { k: "Status", t: "select", o: ["Ide", "Dijadwalkan", "Terbit"] },
    { k: "Jangkauan", t: "number" }, { k: "Link" }] },
};
const data = {};
const SEED = {
  Transaksi: [
    { Tanggal: "2026-10-01", NoBukti: "TRX-0001", Keterangan: "Penjualan kayu - Toko Sumber Rezeki", Jenis: "Masuk", Kategori: "Penjualan", Jumlah: 5533500 },
    { Tanggal: "2026-10-02", NoBukti: "TRX-0002", Keterangan: "Belanja perlengkapan", Jenis: "Keluar", Kategori: "Operasional", Jumlah: 954000 },
    { Tanggal: "2026-10-04", NoBukti: "TRX-0003", Keterangan: "Pembelian stok - Pemasok Utama", Jenis: "Keluar", Kategori: "Pembelian stok", Jumlah: 28800600 }],
  Stok: [
    { Kode: "KY-001", Nama: "Kayu Kaso 5/7", Satuan: "batang", Stok: 120, StokMin: 40, HargaBeli: 32000, HargaJual: 40000 },
    { Kode: "KY-002", Nama: "Papan Meranti 2/20", Satuan: "lembar", Stok: 25, StokMin: 30, HargaBeli: 78000, HargaJual: 95000 }],
  Karyawan: [{ Nama: "Contoh Karyawan", Jabatan: "Supir", Telp: "08xxxxxxxxxx", TglMasuk: "2025-01-10", GajiPokok: 3500000, Status: "Aktif" }],
  Gaji: [{ Periode: "2026-10", Karyawan: "Contoh Karyawan", Pokok: 3500000, Tunjangan: 300000, Potongan: 0, Status: "Dibayar" }],
  Medsos: [{ Tanggal: "2026-10-05", Platform: "Instagram", Judul: "Promo kayu kaso bulan ini", Status: "Terbit", Jangkauan: 1200, Link: "" }],
};

/* ====== LAPISAN DATA (Google Sheets atau localStorage) ====== */
const api = {
  async load(sh) {
    if (!API_URL) return JSON.parse(localStorage.getItem("ugin_" + sh) || "null") || SEED[sh].map(r => ({ ID: uid(), ...r }));
    const r = await fetch(`${API_URL}?sheet=${sh}`); return r.json();
  },
  async save(sh, action, row) {
    if (!API_URL) { localStorage.setItem("ugin_" + sh, JSON.stringify(data[sh])); return; }
    await fetch(API_URL, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ sheet: sh, action, row }) });
  },
};
const uid = () => "ID" + Date.now() + Math.floor(Math.random() * 99);
const val = (r, f) => f.t === "calc" ? f.fn(r) : r[f.k] ?? "";
const show = (r, f) => { let v = val(r, f); if (f.t === "date") v = String(v).slice(0, 10); if (f.t === "month") v = String(v).slice(0, 7); return f.rp ? rp(v) : v; };

/* ====== TABEL GENERIK ====== */
function tag(v) {
  const g = ["Masuk", "Aktif", "Dibayar", "Terbit"], r = ["Keluar", "Nonaktif", "Belum dibayar"];
  return `<span class="tag ${g.includes(v) ? "g" : r.includes(v) ? "r" : "y"}">${v}</span>`;
}
function renderModule(sh) {
  const m = M[sh], el = $("#" + m.sec), q = (el.querySelector("input")?.value || "").toLowerCase();
  const rows = data[sh].filter(r => JSON.stringify(r).toLowerCase().includes(q));
  const heads = m.f.map(f => `<th>${f.k}</th>`).join("") + "<th>Aksi</th>";
  const body = rows.map(r => `<tr>${m.f.map(f => {
    const v = show(r, f);
    return `<td class="${f.rp || f.t === "number" ? "num" : ""}">${["Jenis", "Status"].includes(f.k) ? tag(v) : v}</td>`;
  }).join("")}<td><button class="btn sm" onclick="edit('${sh}','${r.ID}')">Ubah</button> <button class="btn sm del" onclick="del('${sh}','${r.ID}')">Hapus</button></td></tr>`).join("");
  el.innerHTML = `<div class="card"><div class="row"><h3>${m.title}</h3><input placeholder="🔍 Cari..." value="${q}" oninput="renderModule('${sh}');this.focus()"><button class="btn alt" onclick="edit('${sh}')">+ Tambah</button></div>
    <div class="wrap"><table><thead><tr>${heads}</tr></thead><tbody>${body || `<tr><td colspan="99">Belum ada data</td></tr>`}</tbody></table></div></div>`;
  const i = el.querySelector("input"); if (q) { i.focus(); i.setSelectionRange(q.length, q.length); }
}

/* ====== FORM TAMBAH / UBAH ====== */
function edit(sh, id) {
  const m = M[sh], r = id ? data[sh].find(x => x.ID === id) : { Tanggal: today(), TglMasuk: today(), Periode: today().slice(0, 7) };
  const inputs = m.f.filter(f => f.t !== "calc").map(f => {
    const v = id || ["Tanggal", "TglMasuk", "Periode"].includes(f.k) ? String(r[f.k] ?? "").slice(0, f.t === "month" ? 7 : 10) : (r[f.k] ?? "");
    if (f.t === "select") {
      const o = typeof f.o === "function" ? f.o() : f.o;
      return `<label>${f.k}</label><select name="${f.k}">${o.map(x => `<option ${x == r[f.k] ? "selected" : ""}>${x}</option>`).join("")}</select>`;
    }
    return `<label>${f.k}</label><input name="${f.k}" type="${f.t || "text"}" value="${v}" ${f.t === "number" ? 'step="any"' : ""}>`;
  }).join("");
  $("#frm").innerHTML = `<h3>${id ? "Ubah" : "Tambah"} · ${m.title}</h3>${inputs}
    <div class="acts"><button class="btn del" value="x" formnovalidate>Batal</button><button class="btn" id="ok" value="ok">Simpan</button></div>`;
  $("#ok").onclick = async e => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData($("#frm")));
    m.f.forEach(f => { if (f.t === "number" && fd[f.k] !== undefined) fd[f.k] = +fd[f.k] || 0; });
    const row = id ? Object.assign(r, fd) : { ID: uid(), ...fd };
    m.f.filter(f => f.t === "calc").forEach(f => row[f.k] = f.fn(row));
    if (!id) data[sh].push(row);
    $("#dlg").close(); await api.save(sh, id ? "update" : "add", row); refresh();
  };
  $("#dlg").showModal();
}
async function del(sh, id) {
  if (!confirm("Hapus data ini?")) return;
  data[sh] = data[sh].filter(x => x.ID !== id); await api.save(sh, "delete", { ID: id }); refresh();
}

/* ====== DASHBOARD & PEMBUKUAN ====== */
const sum = (a, f) => a.reduce((s, x) => s + (+f(x) || 0), 0);
function renderDash() {
  const t = data.Transaksi, masuk = sum(t.filter(x => x.Jenis === "Masuk"), x => x.Jumlah), keluar = sum(t.filter(x => x.Jenis === "Keluar"), x => x.Jumlah);
  const nilaiStok = sum(data.Stok, x => x.Stok * x.HargaBeli), bulan = today().slice(0, 7);
  const gajiBln = sum(data.Gaji.filter(x => String(x.Periode).slice(0, 7) === bulan), x => x.Total);
  const c = (l, v, cls = "") => `<div class="card stat ${cls}"><small>${l}</small><h2>${v}</h2></div>`;
  $("#stats").innerHTML = c("Total Uang Masuk", rp(masuk), "in") + c("Total Uang Keluar", rp(keluar), "out") + c("Saldo Kas", rp(masuk - keluar)) +
    c("Nilai Stok", rp(nilaiStok)) + c("Karyawan Aktif", data.Karyawan.filter(x => x.Status === "Aktif").length) + c("Gaji Bulan Ini", rp(gajiBln));
  const low = data.Stok.filter(x => +x.Stok <= +x.StokMin);
  $("#lowstok").innerHTML = low.length ? `<table>${low.map(x => `<tr><td>${x.Nama}</td><td class="num neg">${x.Stok} ${x.Satuan}</td></tr>`).join("")}</table>` : "Semua stok aman ✅";
  const last = [...t].sort((a, b) => String(b.Tanggal).localeCompare(a.Tanggal)).slice(0, 5);
  $("#lastTrx").innerHTML = `<table>${last.map(x => `<tr><td>${String(x.Tanggal).slice(0, 10)}</td><td>${x.Keterangan}</td><td class="num ${x.Jenis === "Masuk" ? "pos" : "neg"}">${x.Jenis === "Masuk" ? "+" : "−"}${rp(x.Jumlah)}</td></tr>`).join("")}</table>`;
}
let kasRows = [];
function renderBook() {
  const t = [...data.Transaksi].sort((a, b) => String(a.Tanggal).localeCompare(b.Tanggal));
  let saldo = 0; kasRows = t.map(x => { const m = x.Jenis === "Masuk" ? +x.Jumlah : 0, k = x.Jenis === "Keluar" ? +x.Jumlah : 0; saldo += m - k; return [String(x.Tanggal).slice(0, 10), x.NoBukti, x.Keterangan, x.Kategori, m, k, saldo]; });
  $("#bukuKas").innerHTML = `<table><thead><tr><th>Tanggal</th><th>No. Bukti</th><th>Keterangan</th><th>Kategori</th><th>Masuk</th><th>Keluar</th><th>Saldo</th></tr></thead><tbody>${
    kasRows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td class="num pos">${r[4] ? rp(r[4]) : ""}</td><td class="num neg">${r[5] ? rp(r[5]) : ""}</td><td class="num">${rp(r[6])}</td></tr>`).join("")}</tbody></table>`;
  const jual = sum(t.filter(x => x.Kategori === "Penjualan"), x => x.Jumlah), beli = sum(t.filter(x => x.Kategori === "Pembelian stok"), x => x.Jumlah);
  const beban = sum(t.filter(x => x.Jenis === "Keluar" && x.Kategori !== "Pembelian stok"), x => x.Jumlah);
  const c = (l, v, cls = "") => `<div class="card stat ${cls}"><small>${l}</small><h2>${rp(v)}</h2></div>`;
  $("#lr").innerHTML = c("Penjualan", jual, "in") + c("Pembelian Stok", beli, "out") + c("Beban Operasional", beban, "out") + c("Laba Kotor Kas (Jual − Beli − Beban)", jual - beli - beban);
}
$("#csv").onclick = () => {
  const csv = [["Tanggal", "No Bukti", "Keterangan", "Kategori", "Masuk", "Keluar", "Saldo"], ...kasRows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "buku-kas-ugin.csv"; a.click();
};

/* ====== NAVIGASI & START ====== */
function refresh() { Object.keys(M).forEach(renderModule); renderDash(); renderBook(); }
document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => {
  document.querySelectorAll("[data-go],section").forEach(x => x.classList.remove("on"));
  b.classList.add("on"); $("#" + b.dataset.go).classList.add("on"); $("#judul").textContent = b.textContent.slice(2).trim();
});
$("#tgl").textContent = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
$("#mode").textContent = API_URL ? "🟢 Terhubung ke Google Sheets" : "🟡 Mode demo (data di browser)";
(async () => {
  try { for (const sh of Object.keys(M)) data[sh] = await api.load(sh); }
  catch (e) { alert("Gagal terhubung ke Google Sheets. Periksa API_URL."); Object.keys(M).forEach(s => data[s] = data[s] || []); }
  refresh();
})();
