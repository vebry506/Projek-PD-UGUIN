/* FITUR: Pembukuan (buku kas + ringkasan laba), dihitung dari Transaksi */
let kasRows = [];
const totalMasuk = () => sum(data.Transaksi.filter(x => x.Jenis === "Masuk"), x => x.Jumlah);
const totalKeluar = () => sum(data.Transaksi.filter(x => x.Jenis === "Keluar"), x => x.Jumlah);

registerView(function renderPembukuan() {
  const t = [...data.Transaksi].sort((a, b) => String(a.Tanggal).localeCompare(b.Tanggal));
  let saldo = 0;
  kasRows = t.map(x => {
    const m = x.Jenis === "Masuk" ? +x.Jumlah : 0, k = x.Jenis === "Keluar" ? +x.Jumlah : 0; saldo += m - k;
    return [String(x.Tanggal).slice(0, 10), x.NoBukti, x.Keterangan, x.Kategori, m, k, saldo];
  });
  $("#bukuKas").innerHTML = `<table><thead><tr><th>Tanggal</th><th>No. Bukti</th><th>Keterangan</th><th>Kategori</th><th>Masuk</th><th>Keluar</th><th>Saldo</th></tr></thead><tbody>${
    kasRows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td class="num pos">${r[4] ? rp(r[4]) : ""}</td><td class="num neg">${r[5] ? rp(r[5]) : ""}</td><td class="num">${rp(r[6])}</td></tr>`).join("")}</tbody></table>`;
  const jual = sum(t.filter(x => x.Kategori === "Penjualan"), x => x.Jumlah), beli = sum(t.filter(x => x.Kategori === "Pembelian stok"), x => x.Jumlah);
  const beban = sum(t.filter(x => x.Jenis === "Keluar" && x.Kategori !== "Pembelian stok"), x => x.Jumlah);
  const c = (l, v, cls = "") => `<div class="card stat ${cls}"><small>${l}</small><h2>${rp(v)}</h2></div>`;
  $("#lr").innerHTML = c("Penjualan", jual, "in") + c("Pembelian Stok", beli, "out") + c("Beban Operasional", beban, "out") + c("Laba Kotor Kas (Jual − Beli − Beban)", jual - beli - beban);
});

$("#csv").onclick = () => {
  const csv = [["Tanggal", "No Bukti", "Keterangan", "Kategori", "Masuk", "Keluar", "Saldo"], ...kasRows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "buku-kas-ugin.csv"; a.click();
};
