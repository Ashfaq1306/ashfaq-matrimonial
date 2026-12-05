const REPO = "https://github.com/Ashfaq1306/ashfaq-matrimonial";
const SAVED_KEY = "am-shortlist";

const $ = (id) => document.getElementById(id);
const grid = $("grid");
const modal = $("modal");

const COLORS = ["#1f4d3a", "#8a5a2b", "#5b4b8a", "#2f6f8a", "#a0432f", "#4f6b2f", "#7a3b5c"];

let saved = new Set(JSON.parse(localStorage.getItem(SAVED_KEY) || "[]"));

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function initials(name) {
  return name.split(" ").map((w) => w[0]).slice(0, 2).join("");
}

function avatar(p) {
  const n = parseInt(p.id.replace(/\D/g, ""), 10);
  return `<div class="avatar" style="background:${COLORS[n % COLORS.length]}">${esc(initials(p.name))}</div>`;
}

const heart = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.4 2.4.2.3.6.3.8 0 .8-1.2 2.3-2.4 4.4-2.4 3.7 0 5.8 3.9 4.3 7.2C19.5 16.4 12 21 12 21z"/></svg>`;

function contactLink(p) {
  const params = new URLSearchParams({
    template: "contact-request.yml",
    title: `Contact request for ${p.id}`,
    "profile-id": p.id,
  });
  return `${REPO}/issues/new?${params}`;
}

/* ---------- filters ---------- */

function fillSelect(id, values) {
  const sel = $(id);
  [...new Set(values)].sort().forEach((v) => {
    const o = document.createElement("option");
    o.value = o.textContent = v;
    sel.appendChild(o);
  });
}

fillSelect("f-religion", PROFILES.map((p) => p.religion));
fillSelect("f-district", PROFILES.map((p) => p.district));
fillSelect("f-marital", PROFILES.map((p) => p.marital));

function currentList() {
  const q = $("q").value.trim().toLowerCase();
  const age = $("f-age").value;
  const religion = $("f-religion").value;
  const district = $("f-district").value;
  const marital = $("f-marital").value;
  const onlySaved = $("f-saved").checked;

  let list = PROFILES.filter((p) => {
    if (religion && p.religion !== religion) return false;
    if (district && p.district !== district) return false;
    if (marital && p.marital !== marital) return false;
    if (onlySaved && !saved.has(p.id)) return false;
    if (age) {
      const [lo, hi] = age.split("-").map(Number);
      if (p.age < lo || p.age > hi) return false;
    }
    if (q) {
      const hay = [p.name, p.id, p.profession, p.work, p.study, p.livesIn, p.district].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sort = $("f-sort").value;
  if (sort === "age-asc") list.sort((a, b) => a.age - b.age);
  else if (sort === "age-desc") list.sort((a, b) => b.age - a.age);
  else list.sort((a, b) => b.id.localeCompare(a.id));

  return list;
}

/* ---------- rendering ---------- */

function card(p) {
  const tag = p.marital !== "Never married" ? `<span class="tag">${esc(p.marital)}</span>` : "";
  return `
    <article class="card">
      <div class="card-top">
        ${avatar(p)}
        <div>
          <h3>${esc(p.name)}${tag}</h3>
          <div class="pid">${esc(p.id)} · ${p.age} yrs · ${esc(p.height)}</div>
        </div>
      </div>
      <ul class="facts">
        <li><span>Profession</span>${esc(p.profession)}</li>
        <li><span>Education</span>${esc(p.education)}</li>
        <li><span>Religion</span>${esc(p.religion)}</li>
        <li><span>Lives in</span>${esc(p.livesIn)}</li>
      </ul>
      <div class="card-actions">
        <button class="btn btn-ghost" data-view="${esc(p.id)}">View biodata</button>
        <button class="save ${saved.has(p.id) ? "on" : ""}" data-save="${esc(p.id)}"
          title="${saved.has(p.id) ? "Remove from shortlist" : "Add to shortlist"}"
          aria-label="Shortlist ${esc(p.name)}">${heart}</button>
      </div>
    </article>`;
}

function render() {
  const list = currentList();
  grid.innerHTML = list.map(card).join("");
  $("empty").hidden = list.length > 0;
  $("count").textContent = `Showing ${list.length} of ${PROFILES.length}` +
    (saved.size ? ` · ${saved.size} shortlisted` : "");
}

function openProfile(id) {
  const p = PROFILES.find((x) => x.id === id);
  if (!p) return;
  const rows = [
    ["Age", `${p.age} years`],
    ["Height", p.height],
    ["Marital status", p.marital],
    ["Religion", p.religion],
    ["Home district", p.district],
    ["Currently lives in", p.livesIn],
    ["Education", p.study],
    ["Profession", p.work],
    ["Monthly income", p.income],
  ];
  $("modal-body").innerHTML = `
    <button class="close" aria-label="Close">&times;</button>
    <div class="modal-head">
      ${avatar(p)}
      <div>
        <h3>${esc(p.name)}</h3>
        <div class="muted">Biodata ${esc(p.id)}</div>
      </div>
    </div>
    <table class="detail-table">
      ${rows.map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join("")}
    </table>
    <h4>Family</h4>
    <p>${esc(p.family)}</p>
    <h4>About me</h4>
    <p>${esc(p.about)}</p>
    <h4>Looking for</h4>
    <p>${esc(p.lookingFor)}</p>
    <div class="modal-actions">
      <a class="btn" href="${contactLink(p)}" target="_blank" rel="noopener">Request contact</a>
      <button class="btn btn-ghost" data-save="${esc(p.id)}">${saved.has(p.id) ? "Remove from shortlist" : "Add to shortlist"}</button>
    </div>`;
  modal.showModal();
}

function toggleSave(id) {
  saved.has(id) ? saved.delete(id) : saved.add(id);
  localStorage.setItem(SAVED_KEY, JSON.stringify([...saved]));
  render();
  if (modal.open) openProfile(id);
}

/* ---------- events ---------- */

["q", "f-age", "f-religion", "f-district", "f-marital", "f-sort", "f-saved"].forEach((id) => {
  $(id).addEventListener("input", render);
});

document.addEventListener("click", (e) => {
  const view = e.target.closest("[data-view]");
  const save = e.target.closest("[data-save]");
  if (view) openProfile(view.dataset.view);
  else if (save) toggleSave(save.dataset.save);
  else if (e.target.closest(".close") || e.target === modal) modal.close();
});

$("register-link").href = `${REPO}/issues/new?template=biodata.yml`;

render();
