// ============================================================
//  SOFT GIRL PRODUCTIVITY DASHBOARD — script.js
//  All data persists via localStorage.
// ============================================================

// ---- Runs when the page fully loads ----
document.addEventListener('DOMContentLoaded', () => {
  initIntention();
  initTodoList();
  initSelfCare();
  initAffirmations();
  initGoals();
});


// ============================================================
//  🕊️  DAILY INTENTIONS
// ============================================================

function initIntention() {
  const input   = document.getElementById('intention-input');
  const saveBtn = document.getElementById('save-intention-btn');
  const display = document.getElementById('intention-display');
  const textEl  = document.getElementById('intention-text');

  // Load saved intention on page load
  const saved = localStorage.getItem('softgirl_intention');
  if (saved) {
    textEl.textContent = saved;
    display.classList.remove('hidden');
  }

  // Save on button click
  saveBtn.addEventListener('click', () => {
    const value = input.value.trim();
    if (!value) return;

    localStorage.setItem('softgirl_intention', value);
    textEl.textContent = value;
    display.classList.remove('hidden');
    input.value = '';
  });

  // Also save on Enter key
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveBtn.click();
  });
}


// ============================================================
//  ✅  TO-DO LIST
// ============================================================

function initTodoList() {
  const input   = document.getElementById('todo-input');
  const addBtn  = document.getElementById('add-todo-btn');
  const list    = document.getElementById('todo-list');

  // Load tasks from localStorage (array of { id, text, done })
  let tasks = JSON.parse(localStorage.getItem('softgirl_tasks') || '[]');

  // Render all tasks on page load
  tasks.forEach(task => renderTask(task));

  // Add task on button click
  addBtn.addEventListener('click', () => {
    const text = input.value.trim();
    if (!text) return;

    // Create task object with unique ID
    const task = {
      id:   Date.now(),
      text: text,
      done: false
    };

    tasks.push(task);
    saveTasks();
    renderTask(task);
    input.value = '';
  });

  // Add task on Enter key
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addBtn.click();
  });

  // Renders a single task <li> into the list
  function renderTask(task) {
    const li = document.createElement('li');
    li.classList.add('todo-item');
    if (task.done) li.classList.add('completed');
    li.dataset.id = task.id;

    // Checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.classList.add('todo-check');
    checkbox.checked = task.done;

    // Label (task text)
    const label = document.createElement('span');
    label.classList.add('todo-label');
    label.textContent = task.text;

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.classList.add('todo-delete');
    deleteBtn.innerHTML = '✕';
    deleteBtn.setAttribute('aria-label', 'Delete task');

    // Toggle done state
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      li.classList.toggle('completed', task.done);
      saveTasks();
    });

    // Click label to toggle too
    label.addEventListener('click', () => {
      checkbox.checked = !checkbox.checked;
      checkbox.dispatchEvent(new Event('change'));
    });

    // Remove task
    deleteBtn.addEventListener('click', () => {
      // Fade out before removing
      li.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      li.style.opacity    = '0';
      li.style.transform  = 'translateX(10px)';
      setTimeout(() => {
        li.remove();
        tasks = tasks.filter(t => t.id !== task.id);
        saveTasks();
      }, 260);
    });

    li.appendChild(checkbox);
    li.appendChild(label);
    li.appendChild(deleteBtn);
    list.appendChild(li);
  }

  // Saves current tasks array to localStorage
  function saveTasks() {
    localStorage.setItem('softgirl_tasks', JSON.stringify(tasks));
  }
}


// ============================================================
//  💆  SELF-CARE TRACKER
// ============================================================

function initSelfCare() {
  const buttons = document.querySelectorAll('.selfcare-btn');

  // Load saved state object (e.g. { water: true, study: false, ... })
  const state = JSON.parse(localStorage.getItem('softgirl_selfcare') || '{}');

  // Apply saved states on load
  buttons.forEach(btn => {
    const key = btn.dataset.key;
    if (state[key]) btn.classList.add('active');

    // Toggle on click
    btn.addEventListener('click', () => {
      state[key] = !state[key];
      btn.classList.toggle('active', state[key]);
      localStorage.setItem('softgirl_selfcare', JSON.stringify(state));
    });
  });
}


// ============================================================
//  💗  AFFIRMATION GENERATOR
// ============================================================

function initAffirmations() {
  // 🌸 List of soft affirmations
  const affirmations = [
    "I am building my future step by step.",
    "It's okay to grow slowly.",
    "I deserve calm success.",
    "I am worthy of everything I desire.",
    "My pace is perfect for my journey.",
    "I attract abundance and peace effortlessly.",
    "Resting is part of the process.",
    "I trust myself to figure it out.",
    "Every small step is still a step forward.",
    "I am becoming the girl I always wanted to be.",
    "Soft does not mean weak — it means intentional.",
    "I am allowed to take up space.",
    "My dreams are valid and within reach.",
    "I choose growth over perfection.",
    "I release what no longer serves me."
  ];

  const textEl  = document.getElementById('affirmation-text');
  const newBtn  = document.getElementById('new-affirmation-btn');

  // Track last index to avoid repeating
  let lastIndex = -1;

  function getNewAffirmation() {
    let index;
    // Pick a random index that isn't the last one shown
    do {
      index = Math.floor(Math.random() * affirmations.length);
    } while (index === lastIndex && affirmations.length > 1);
    lastIndex = index;
    return affirmations[index];
  }

  function showAffirmation() {
    // Fade out, swap text, fade back in
    textEl.classList.add('fade-swap');
    setTimeout(() => {
      textEl.textContent = getNewAffirmation();
      textEl.classList.remove('fade-swap');
    }, 400);
  }

  // Show a random one on load
  textEl.textContent = getNewAffirmation();

  // New affirmation on button click
  newBtn.addEventListener('click', showAffirmation);
}


// ============================================================
//  🌙  GOALS SECTION
// ============================================================

function initGoals() {
  const shortGoals = document.getElementById('short-goals');
  const longGoals  = document.getElementById('long-goals');

  // Load saved goals
  shortGoals.value = localStorage.getItem('softgirl_short_goals') || '';
  longGoals.value  = localStorage.getItem('softgirl_long_goals')  || '';

  // Auto-save on every keystroke (debounced by 600ms)
  shortGoals.addEventListener('input', debounce(() => {
    localStorage.setItem('softgirl_short_goals', shortGoals.value);
  }, 600));

  longGoals.addEventListener('input', debounce(() => {
    localStorage.setItem('softgirl_long_goals', longGoals.value);
  }, 600));
}


// ============================================================
//  🛠️  UTILITY: DEBOUNCE
//  Delays a function call until typing pauses.
// ============================================================
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}
