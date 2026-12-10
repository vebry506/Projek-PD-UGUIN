/* FITUR: Media Sosial */
registerModule("Medsos", {
  sec: "medsos", title: "Konten Media Sosial", f: [
    { k: "Tanggal", t: "date" }, { k: "Platform", t: "select", o: ["Instagram", "Facebook", "TikTok", "WhatsApp", "Tokopedia", "Shopee"] },
    { k: "Judul" }, { k: "Status", t: "select", o: ["Ide", "Dijadwalkan", "Terbit"] },
    { k: "Jangkauan", t: "number" }, { k: "Link" }]
}, [{ Tanggal: "2026-10-05", Platform: "Instagram", Judul: "Promo kayu kaso bulan ini", Status: "Terbit", Jangkauan: 1200, Link: "" }]);
