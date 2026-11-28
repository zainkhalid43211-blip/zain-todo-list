// ---- Data (array of task objects) ----
let tasks = [];
try { tasks = JSON.parse(localStorage.getItem("tasks")) || []; } catch (e) { tasks = []; }
let editingId = null;

const list = document.getElementById("list");
const input = document.getElementById("newTask");
const countEl = document.getElementById("count");

function save() {
  try { localStorage.setItem("tasks", JSON.stringify(tasks)); } catch (e) {}
}

// ---- CREATE / ADD ----
function addTask() {
  const text = input.value.trim();
  if (!text) { input.focus(); return; }
  tasks.push({ id: Date.now(), text: text, done: false });
  input.value = "";
  save(); render();
}

// ---- UPDATE (edit text) ----
function saveEdit(id, newText) {
  const text = newText.trim();
  if (text) {
    const t = tasks.find(t => t.id === id);
    t.text = text;
  }
  editingId = null;
  save(); render();
}

function toggleDone(id) {
  const t = tasks.find(t => t.id === id);
  t.done = !t.done;
  save(); render();
}

// ---- DELETE one task ----
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save(); render();
}

// ---- RESET whole list ----
function resetList() {
  if (tasks.length && confirm("Delete all tasks and start fresh?")) {
    tasks = [];
    save(); render();
  }
}

// ---- READ (show list on screen) ----
function render() {
  list.innerHTML = "";
  if (!tasks.length) {
    list.innerHTML = '<div class="empty">No tasks yet. Add your first one above.</div>';
  }
  tasks.forEach(t => {
    const li = document.createElement("li");
    if (t.done) li.className = "done";

    const cb = document.createElement("input");
    cb.type = "checkbox"; cb.checked = t.done;
    cb.onchange = () => toggleDone(t.id);
    li.appendChild(cb);

    if (editingId === t.id) {
      const edit = document.createElement("input");
      edit.type = "text"; edit.value = t.text;
      edit.onkeydown = e => {
        if (e.key === "Enter") saveEdit(t.id, edit.value);
        if (e.key === "Escape") { editingId = null; render(); }
      };
      li.appendChild(edit);
      const ok = document.createElement("button");
      ok.textContent = "Save";
      ok.onclick = () => saveEdit(t.id, edit.value);
      li.appendChild(ok);
      setTimeout(() => edit.focus(), 0);
    } else {
      const span = document.createElement("span");
      span.textContent = t.text;
      li.appendChild(span);
      const ed = document.createElement("button");
      ed.className = "ghost"; ed.textContent = "Edit";
      ed.onclick = () => { editingId = t.id; render(); };
      li.appendChild(ed);
      const del = document.createElement("button");
      del.className = "danger"; del.textContent = "Delete";
      del.onclick = () => deleteTask(t.id);
      li.appendChild(del);
    }
    list.appendChild(li);
  });
  const left = tasks.filter(t => !t.done).length;
  countEl.textContent = tasks.length ? left + " of " + tasks.length + " tasks left" : "";
}

document.getElementById("addBtn").onclick = addTask;
document.getElementById("resetBtn").onclick = resetList;
input.onkeydown = e => { if (e.key === "Enter") addTask(); };
render();