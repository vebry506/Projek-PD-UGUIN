/** SKEMA: kolom tiap fitur (tab) di Google Sheets. Tambah fitur baru = tambah baris di sini. */
const HEAD = {
  Transaksi: ["ID", "Tanggal", "NoBukti", "Keterangan", "Jenis", "Kategori", "Jumlah"],
  Stok: ["ID", "Kode", "Nama", "Satuan", "Stok", "StokMin", "HargaBeli", "HargaJual"],
  Karyawan: ["ID", "Nama", "Jabatan", "Telp", "TglMasuk", "GajiPokok", "Status"],
  Gaji: ["ID", "Periode", "Karyawan", "Pokok", "Tunjangan", "Potongan", "Total", "Status"],
  Medsos: ["ID", "Tanggal", "Platform", "Judul", "Status", "Jangkauan", "Link"],
};
