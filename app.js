let data = JSON.parse(localStorage.getItem("data")) || {};

let selectedMonth = new Date().getMonth() + 1;

/* MONTHS */
const monthNames = [
  "Jan","Feb","Mar","Apr","May","Jun",
  "Jul","Aug","Sep","Oct","Nov","Dec"
];

const months = document.getElementById("months");

if (months) {

  monthNames.forEach((m, i) => {

    let btn = document.createElement("button");
    btn.innerText = m;

    btn.onclick = () => {
      selectedMonth = i + 1;
      renderCalendar();
    };

    months.appendChild(btn);
  });

  renderCalendar();
}

/* CALENDAR */
function renderCalendar() {

  const cal = document.getElementById("calendar");
  if (!cal) return;

  cal.innerHTML = "";

  const year = new Date().getFullYear();

  const today = new Date();
  const todayStr =
    `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;

  const days = new Date(year, selectedMonth, 0).getDate();

  for (let i = 1; i <= days; i++) {

    const date =
      `${year}-${String(selectedMonth).padStart(2,'0')}-${String(i).padStart(2,'0')}`;

    const tasks = data[date]?.tasks || [];
    const done = tasks.filter(t => t.done).length;
    const total = tasks.length;

    const percent = total ? done / total : 0;

    const div = document.createElement("div");
    div.className = "day";

    div.style.background = getHeatColor(percent);

    /* today highlight*/
    if (date === todayStr) {
      div.style.outline = "2px solid #a78bfa";
    }

    div.innerHTML = `
      <div>${i}</div>
      ${createRing(percent)}
    `;

    div.onclick = () => openDay(date);

    cal.appendChild(div);
  }
}

function getHeatColor(p) {
  if (p === 0) return "#ccd0cf";
  if (p < 0.3) return "#9ba8ab";
  if (p < 0.6) return "#4a5c6a";
  if (p < 0.9) return "#253745";
  return "#11212d";
}

/* RING */
function createRing(percent) {

  let r = 14;
  let c = 2 * Math.PI * r;
  let offset = c - percent * c;

  return `
  <svg class="ring" viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="${r}" stroke="#eee" stroke-width="4" fill="none"/>
    <circle cx="20" cy="20" r="${r}"
      stroke="#fff264"
      stroke-width="4"
      fill="none"
      stroke-dasharray="${c}"
      stroke-dashoffset="${offset}"
      transform="rotate(-90 20 20)"/>
  </svg>`;
}

function openDay(date) {
  if (!date) return;
  localStorage.setItem("selectedDate", date);
  window.location.href = "daily.html";
}

/* DAILY INIT */
if (document.getElementById("taskList")) {

  let date = localStorage.getItem("selectedDate");

  if (!date) {
    date = new Date().toISOString().split("T")[0];
  }

  const title = document.getElementById("dateTitle");
  if (title) title.innerText = date;

  if (!data[date]) {
    data[date] = { tasks: [] };
  }

  renderTasks(date);
}

/* TASKS */
function addTask() {

  const date = localStorage.getItem("selectedDate");
  const input = document.getElementById("taskInput");

  if (!input || !input.value.trim()) return;

  if (!data[date]) data[date] = { tasks: [] };

  data[date].tasks.push({
    text: input.value,
    done: false
  });

  input.value = "";

  save();
  renderTasks(date);
}

function deleteTask(i) {

  const date = localStorage.getItem("selectedDate");
  if (!data[date]) return;

  data[date].tasks.splice(i, 1);

  save();
  renderTasks(date);
}

function toggleTask(i) {

  const date = localStorage.getItem("selectedDate");
  if (!data[date]) return;

  data[date].tasks[i].done = !data[date].tasks[i].done;

  save();
  renderTasks(date);
}

function renderTasks(date) {

  const list = document.getElementById("taskList");
  if (!list) return;

  list.innerHTML = "";

  const tasks = data[date]?.tasks || [];

  tasks.forEach((t, i) => {

    const li = document.createElement("li");

    li.innerHTML = `
      <span class="${t.done ? 'done' : ''}">${t.text}</span>
      <div>
        <input type="checkbox"
          ${t.done ? "checked" : ""}
          onclick="toggleTask(${i})">
        <button onclick="deleteTask(${i})">❌</button>
      </div>
    `;

    list.appendChild(li);
  });

  updateProgress(date);
}

function updateProgress(date) {

  const tasks = data[date]?.tasks || [];

  if (!tasks.length) {
    const p = document.getElementById("progress");
    if (p) p.innerText = "0%";
    return;
  }

  const done = tasks.filter(t => t.done).length;

  const p = document.getElementById("progress");
  if (p) p.innerText = Math.round(done / tasks.length * 100) + "%";
}

function save() {
  localStorage.setItem("data", JSON.stringify(data));
}