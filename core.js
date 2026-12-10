/* ====== INTI: helper, penyimpanan data, tabel & form generik ====== */
const rp = n => "Rp " + (Number(n) || 0).toLocaleString("id-ID");
const $ = s => document.querySelector(s);
const today = () => new Date().toISOString().slice(0, 10);
const uid = () => "ID" + Date.now() + Math.floor(Math.random() * 99);
const sum = (a, f) => a.reduce((s, x) => s + (+f(x) || 0), 0);

const M = {};      // definisi modul CRUD (diisi tiap fitur)
const SEED = {};   // data contoh mode demo
const data = {};   // data aktif di memori
const views = [];  // fungsi render khusus (dashboard, pembukuan)

function registerModule(sheet, def, seed) { M[sheet] = def; SEED[sheet] = seed; }
function registerView(fn) { views.push(fn); }
function refresh() { Object.keys(M).forEach(renderModule); views.forEach(f => f()); }

/* ---- Lapisan data: Google Sheets atau localStorage ---- */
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

/* ---- Tampilan nilai ---- */
const val = (r, f) => f.t === "calc" ? f.fn(r) : r[f.k] ?? "";
const show = (r, f) => { let v = val(r, f); if (f.t === "date") v = String(v).slice(0, 10); if (f.t === "month") v = String(v).slice(0, 7); return f.rp ? rp(v) : v; };
function tag(v) {
  const g = ["Masuk", "Aktif", "Dibayar", "Terbit"], r = ["Keluar", "Nonaktif", "Belum dibayar"];
  return `<span class="tag ${g.includes(v) ? "g" : r.includes(v) ? "r" : "y"}">${v}</span>`;
}

/* ---- Tabel generik ---- */
function renderModule(sh) {
  const m = M[sh], el = $("#" + m.sec), q = (el.querySelector("input")?.value || "").toLowerCase();
  const rows = data[sh].filter(r => JSON.stringify(r).toLowerCase().includes(q));
  const heads = m.f.map(f => `<th>${f.k}</th>`).join("") + "<th>Aksi</th>";
  const body = rows.map(r => `<tr>${m.f.map(f => {
    const v = show(r, f);
    return `<td class="${f.rp || f.t === "number" ? "num" : ""}">${["Jenis", "Status"].includes(f.k) ? tag(v) : v}</td>`;
  }).join("")}<td><button class="btn sm" onclick="edit('${sh}','${r.ID}')">Ubah</button> <button class="btn sm del" onclick="del('${sh}','${r.ID}')">Hapus</button></td></tr>`).join("");
  el.innerHTML = `<div class="card"><div class="row"><h3>${m.title}</h3><input placeholder="🔍 Cari..." value="${q}" oninput="renderModule('${sh}')"><button class="btn alt" onclick="edit('${sh}')">+ Tambah</button></div>
    <div class="wrap"><table><thead><tr>${heads}</tr></thead><tbody>${body || `<tr><td colspan="99">Belum ada data</td></tr>`}</tbody></table></div></div>`;
  const i = el.querySelector("input"); if (q) { i.focus(); i.setSelectionRange(q.length, q.length); }
}

/* ---- Form tambah / ubah ---- */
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
