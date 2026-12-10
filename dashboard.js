/* FITUR: Dashboard (ringkasan dari semua fitur lain) */
registerView(function renderDashboard() {
  const c = (l, v, cls = "") => `<div class="card stat ${cls}"><small>${l}</small><h2>${v}</h2></div>`;
  $("#stats").innerHTML = c("Total Uang Masuk", rp(totalMasuk()), "in") + c("Total Uang Keluar", rp(totalKeluar()), "out") +
    c("Saldo Kas", rp(totalMasuk() - totalKeluar())) + c("Nilai Stok", rp(nilaiStok())) +
    c("Karyawan Aktif", karyawanAktif()) + c("Gaji Bulan Ini", rp(gajiBulanIni()));
  const low = stokMenipis();
  $("#lowstok").innerHTML = low.length ? `<table>${low.map(x => `<tr><td>${x.Nama}</td><td class="num neg">${x.Stok} ${x.Satuan}</td></tr>`).join("")}</table>` : "Semua stok aman ✅";
  const last = [...data.Transaksi].sort((a, b) => String(b.Tanggal).localeCompare(a.Tanggal)).slice(0, 5);
  $("#lastTrx").innerHTML = `<table>${last.map(x => `<tr><td>${String(x.Tanggal).slice(0, 10)}</td><td>${x.Keterangan}</td><td class="num ${x.Jenis === "Masuk" ? "pos" : "neg"}">${x.Jenis === "Masuk" ? "+" : "−"}${rp(x.Jumlah)}</td></tr>`).join("")}</table>`;
});
