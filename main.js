/* MAIN: navigasi & start aplikasi */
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
