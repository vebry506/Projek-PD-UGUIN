/* FITUR: Manajemen Karyawan */
registerModule("Karyawan", {
  sec: "karyawan", title: "Data Karyawan", f: [
    { k: "Nama" }, { k: "Jabatan" }, { k: "Telp" }, { k: "TglMasuk", t: "date" },
    { k: "GajiPokok", t: "number", rp: 1 }, { k: "Status", t: "select", o: ["Aktif", "Cuti", "Nonaktif"] }]
}, [{ Nama: "Contoh Karyawan", Jabatan: "Supir", Telp: "08xxxxxxxxxx", TglMasuk: "2025-01-10", GajiPokok: 3500000, Status: "Aktif" }]);

const karyawanAktif = () => data.Karyawan.filter(x => x.Status === "Aktif").length;
