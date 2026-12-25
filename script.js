const KEY = "vsms_jobs";
const $ = (id) => document.getElementById(id);
const fields = ["owner", "phone", "plate", "model", "service", "date", "cost"];
let jobs = load();
let editId = null;

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(jobs)); }
  catch { alert("Could not save. Check your browser storage settings."); }
}

// Stops typed text from being run as HTML
const safe = (text) => String(text).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function render() {
  const done = jobs.filter((j) => j.status === "Completed");
  const revenue = done.reduce((sum, j) => sum + Number(j.cost), 0);
  const stats = [
    ["Total bookings", jobs.length],
    ["Open jobs", jobs.length - done.length],
    ["Completed", done.length],
    ["Revenue", "₹" + revenue.toLocaleString("en-IN")],
  ];
  $("stats").innerHTML = stats.map(([name, value]) => `<div><b>${value}</b>${name}</div>`).join("");

  const text = $("search").value.toLowerCase();
  const status = $("filter").value;
  const shown = jobs.filter((j) =>
    (j.owner + " " + j.plate).toLowerCase().includes(text) && (!status || j.status === status));

  $("list").innerHTML = shown.map((j) => `
    <div class="job">
      <div>
        <span class="plate">${safe(j.plate)}</span>
        <div><strong>${safe(j.owner)}</strong>, ${safe(j.phone)}</div>
        <div>${safe(j.model)}: ${safe(j.service)} on ${safe(j.date)}, ₹${safe(j.cost)}</div>
      </div>
      <div class="actions" data-id="${j.id}">
        <select aria-label="Status">
          ${["Pending", "In progress", "Completed"].map((s) =>
            `<option ${s === j.status ? "selected" : ""}>${s}</option>`).join("")}
        </select>
        <button data-act="edit">Edit</button>
        <button data-act="delete">Delete</button>
      </div>
    </div>`).join("") || "<p>No records found. Add a booking using the form.</p>";
}

function resetForm() {
  editId = null;
  $("form").reset();
  $("formTitle").textContent = "New service booking";
  $("cancelBtn").hidden = true;
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(fields.map((f) => [f, $(f).value.trim()]));
  data.plate = data.plate.toUpperCase();
  if (editId) Object.assign(jobs.find((j) => j.id === editId), data);
  else jobs.unshift({ id: String(Date.now()), status: "Pending", ...data });
  save();
  resetForm();
  render();
});

$("list").addEventListener("change", (e) => {
  const id = e.target.closest(".actions").dataset.id;
  jobs.find((j) => j.id === id).status = e.target.value;
  save();
  render();
});

$("list").addEventListener("click", (e) => {
  const act = e.target.dataset.act;
  if (!act) return;
  const id = e.target.closest(".actions").dataset.id;
  if (act === "delete") {
    if (!confirm("Delete this record?")) return;
    jobs = jobs.filter((j) => j.id !== id);
    if (editId === id) resetForm();
    save();
    render();
  } else {
    const job = jobs.find((j) => j.id === id);
    editId = id;
    fields.forEach((f) => ($(f).value = job[f]));
    $("formTitle").textContent = "Edit booking";
    $("cancelBtn").hidden = false;
    $("owner").focus();
  }
});

$("cancelBtn").addEventListener("click", resetForm);
$("search").addEventListener("input", render);
$("filter").addEventListener("change", render);
render();
