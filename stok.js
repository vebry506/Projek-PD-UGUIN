/* FITUR: Stok Barang */
registerModule("Stok", {
  sec: "stok", title: "Stok Barang", f: [
    { k: "Kode" }, { k: "Nama" }, { k: "Satuan", t: "select", o: ["m³", "batang", "lembar", "pcs", "sak"] },
    { k: "Stok", t: "number" }, { k: "StokMin", t: "number" },
    { k: "HargaBeli", t: "number", rp: 1 }, { k: "HargaJual", t: "number", rp: 1 }]
}, [
  { Kode: "KY-001", Nama: "Kayu Kaso 5/7", Satuan: "batang", Stok: 120, StokMin: 40, HargaBeli: 32000, HargaJual: 40000 },
  { Kode: "KY-002", Nama: "Papan Meranti 2/20", Satuan: "lembar", Stok: 25, StokMin: 30, HargaBeli: 78000, HargaJual: 95000 }]);

const stokMenipis = () => data.Stok.filter(x => +x.Stok <= +x.StokMin);
const nilaiStok = () => sum(data.Stok, x => x.Stok * x.HargaBeli);
