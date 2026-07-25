const NUM_PHILOSOPHERS = 5;
const ACTIONS = ["THINK", "WAIT", "EAT"];
const ALPHA = 0.2;
const GAMMA = 0.85;
const EPSILON = 0.18;
const EATING_DURATION = 3;
const LOG_LIMIT = 90;

const tableEl = document.getElementById("table");
const logEl = document.getElementById("log");
const statsEl = {
  steps: document.getElementById("steps"),
  meals: document.getElementById("meals"),
  conflicts: document.getElementById("conflicts"),
  efficiency: document.getElementById("efficiency")
};

const state = {
  running: false,
  timer: null,
  steps: 0,
  totalMeals: 0,
  conflicts: 0,
  forks: Array(NUM_PHILOSOPHERS).fill(null).map(() => ({ inUseBy: null })),
  philosophers: Array(NUM_PHILOSOPHERS).fill(null).map((_, id) => ({
    id,
    currentState: "THINKING",
    meals: 0,
    eatingTicks: 0,
    qTable: {}
  }))
};

function getStateKey(p) {
  const leftFree = state.forks[p.id].inUseBy === null ? 1 : 0;
  const rightForkId = (p.id + 1) % NUM_PHILOSOPHERS;
  const rightFree = state.forks[rightForkId].inUseBy === null ? 1 : 0;
  return `${p.currentState}:${leftFree}${rightFree}`;
}

function getQValues(p, key) {
  if (!p.qTable[key]) {
    p.qTable[key] = Object.fromEntries(ACTIONS.map((a) => [a, 0]));
  }
  return p.qTable[key];
}

function chooseAction(p, key) {
  if (p.currentState === "EATING" && p.eatingTicks > 0) {
    return "EAT";
  }
  if (Math.random() < EPSILON) {
    return ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
  }
  const qValues = getQValues(p, key);
  return ACTIONS.reduce((best, action) =>
    qValues[action] > qValues[best] ? action : best, ACTIONS[0]);
}

function updateQ(p, prevKey, action, reward, nextKey) {
  const currentQ = getQValues(p, prevKey)[action];
  const nextQ = Math.max(...Object.values(getQValues(p, nextKey)));
  const updated = currentQ + ALPHA * (reward + GAMMA * nextQ - currentQ);
  p.qTable[prevKey][action] = updated;
}

function setForksForPhilosopher(id, acquire) {
  const rightForkId = (id + 1) % NUM_PHILOSOPHERS;
  state.forks[id].inUseBy = acquire ? id : null;
  state.forks[rightForkId].inUseBy = acquire ? id : null;
}

function logEvent(message) {
  const entry = document.createElement("li");
  entry.textContent = `#${state.steps} ${message}`;
  logEl.prepend(entry);
  while (logEl.children.length > LOG_LIMIT) {
    logEl.removeChild(logEl.lastChild);
  }
}

function runAction(p, action) {
  let reward = 0;
  const leftFree = state.forks[p.id].inUseBy === null;
  const rightForkId = (p.id + 1) % NUM_PHILOSOPHERS;
  const rightFree = state.forks[rightForkId].inUseBy === null;

  if (action === "THINK") {
    if (p.currentState === "EATING") {
      setForksForPhilosopher(p.id, false);
    }
    p.currentState = "THINKING";
    p.eatingTicks = 0;
    reward = 0.2;
    logEvent(`Philosopher ${p.id + 1} is thinking`);
    return reward;
  }

  if (action === "WAIT") {
    p.currentState = "WAITING";
    reward = 0.1;
    logEvent(`Philosopher ${p.id + 1} is waiting`);
    return reward;
  }

  if (p.currentState === "EATING" && p.eatingTicks > 0) {
    p.eatingTicks -= 1;
    reward = 1.5;
    if (p.eatingTicks === 0) {
      p.currentState = "THINKING";
      setForksForPhilosopher(p.id, false);
      logEvent(`Philosopher ${p.id + 1} finished eating`);
    } else {
      logEvent(`Philosopher ${p.id + 1} continues eating`);
    }
    return reward;
  }

  if (leftFree && rightFree) {
    setForksForPhilosopher(p.id, true);
    p.currentState = "EATING";
    p.eatingTicks = EATING_DURATION;
    p.meals += 1;
    state.totalMeals += 1;
    reward = 4;
    logEvent(`Philosopher ${p.id + 1} started eating`);
    return reward;
  }

  p.currentState = "WAITING";
  state.conflicts += 1;
  reward = -2;
  logEvent(`Philosopher ${p.id + 1} had a fork conflict`);
  return reward;
}

function updateStats() {
  statsEl.steps.textContent = String(state.steps);
  statsEl.meals.textContent = String(state.totalMeals);
  statsEl.conflicts.textContent = String(state.conflicts);
  const efficiency =
    state.steps === 0 ? 0 : (state.totalMeals / state.steps) / NUM_PHILOSOPHERS;
  statsEl.efficiency.textContent = efficiency.toFixed(2);
}

function renderTable() {
  tableEl.innerHTML = "";
  const center = 210;
  const philosopherRadius = 170;
  const forkRadius = 120;

  state.philosophers.forEach((p, i) => {
    const angle = (Math.PI * 2 * i) / NUM_PHILOSOPHERS - Math.PI / 2;
    const x = center + philosopherRadius * Math.cos(angle);
    const y = center + philosopherRadius * Math.sin(angle);

    const philosopherEl = document.createElement("div");
    philosopherEl.className = `philosopher ${p.currentState.toLowerCase()}`;
    philosopherEl.style.left = `${x}px`;
    philosopherEl.style.top = `${y}px`;
    philosopherEl.setAttribute(
      "aria-label",
      `Philosopher ${p.id + 1}, currently ${p.currentState.toLowerCase()}, has eaten ${p.meals} meals`
    );
    philosopherEl.textContent = `P${p.id + 1} ${p.currentState} (${p.meals})`;
    tableEl.appendChild(philosopherEl);
  });

  state.forks.forEach((fork, i) => {
    const angle = (Math.PI * 2 * (i + 0.5)) / NUM_PHILOSOPHERS - Math.PI / 2;
    const x = center + forkRadius * Math.cos(angle);
    const y = center + forkRadius * Math.sin(angle);
    const forkEl = document.createElement("div");
    forkEl.className = `fork ${fork.inUseBy !== null ? "in-use" : ""}`;
    forkEl.style.left = `${x}px`;
    forkEl.style.top = `${y}px`;
    forkEl.title = fork.inUseBy === null ? "Free fork" : `Used by P${fork.inUseBy + 1}`;
    tableEl.appendChild(forkEl);
  });
}

function tick() {
  state.steps += 1;
  const ordered = [...state.philosophers];
  for (let i = ordered.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
  }

  ordered.forEach((p) => {
    const prevKey = getStateKey(p);
    const action = chooseAction(p, prevKey);
    const reward = runAction(p, action);
    const nextKey = getStateKey(p);
    updateQ(p, prevKey, action, reward, nextKey);
  });

  updateStats();
  renderTable();
}

function start() {
  if (state.running) return;
  state.running = true;
  state.timer = setInterval(tick, 500);
  logEvent("Simulation started");
}

function pause() {
  if (!state.running) return;
  clearInterval(state.timer);
  state.running = false;
  logEvent("Simulation paused");
}

function reset() {
  pause();
  state.steps = 0;
  state.totalMeals = 0;
  state.conflicts = 0;
  state.forks.forEach((fork) => {
    fork.inUseBy = null;
  });
  state.philosophers.forEach((p) => {
    p.currentState = "THINKING";
    p.meals = 0;
    p.eatingTicks = 0;
    p.qTable = {};
  });
  logEl.innerHTML = "";
  updateStats();
  renderTable();
  logEvent("Simulation reset");
}

document.getElementById("startBtn").addEventListener("click", start);
document.getElementById("pauseBtn").addEventListener("click", pause);
document.getElementById("resetBtn").addEventListener("click", reset);

updateStats();
renderTable();
