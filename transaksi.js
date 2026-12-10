/* FITUR: Transaksi Masuk / Keluar */
registerModule("Transaksi", {
  sec: "transaksi", title: "Transaksi Masuk / Keluar", f: [
    { k: "Tanggal", t: "date" }, { k: "NoBukti" }, { k: "Keterangan" },
    { k: "Jenis", t: "select", o: ["Masuk", "Keluar"] },
    { k: "Kategori", t: "select", o: ["Penjualan", "Pembelian stok", "Gaji", "BBM", "Bongkar muat", "Operasional", "Piutang", "Lainnya"] },
    { k: "Jumlah", t: "number", rp: 1 }]
}, [
  { Tanggal: "2026-10-01", NoBukti: "TRX-0001", Keterangan: "Penjualan kayu - Toko Sumber Rezeki", Jenis: "Masuk", Kategori: "Penjualan", Jumlah: 5533500 },
  { Tanggal: "2026-10-02", NoBukti: "TRX-0002", Keterangan: "Belanja perlengkapan", Jenis: "Keluar", Kategori: "Operasional", Jumlah: 954000 },
  { Tanggal: "2026-10-04", NoBukti: "TRX-0003", Keterangan: "Pembelian stok - Pemasok Utama", Jenis: "Keluar", Kategori: "Pembelian stok", Jumlah: 28800600 }]);
