/* FITUR: Catatan Penggajian */
registerModule("Gaji", {
  sec: "gaji", title: "Catatan Penggajian", f: [
    { k: "Periode", t: "month" }, { k: "Karyawan", t: "select", o: () => data.Karyawan.map(x => x.Nama) },
    { k: "Pokok", t: "number", rp: 1 }, { k: "Tunjangan", t: "number", rp: 1 }, { k: "Potongan", t: "number", rp: 1 },
    { k: "Total", t: "calc", rp: 1, fn: r => (+r.Pokok || 0) + (+r.Tunjangan || 0) - (+r.Potongan || 0) },
    { k: "Status", t: "select", o: ["Belum dibayar", "Dibayar"] }]
}, [{ Periode: "2026-10", Karyawan: "Contoh Karyawan", Pokok: 3500000, Tunjangan: 300000, Potongan: 0, Status: "Dibayar" }]);

const gajiBulanIni = () => sum(data.Gaji.filter(x => String(x.Periode).slice(0, 7) === today().slice(0, 7)), x => x.Total || (+x.Pokok + +x.Tunjangan - +x.Potongan));
