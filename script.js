const philosophers = [];
const forks = [];

for (let i = 0; i < 5; i++) {
    forks.push(document.getElementById(`f${i}`));
}

for (let i = 0; i < 5; i++) {
    philosophers.push(document.getElementById(`p${i}`));
}

/* ================= RL SETUP ================= */

const actions = ["THINK", "WAIT", "EAT"];

// Q-table: 5 philosophers × 3 states × 3 actions
const Q = [];

for (let i = 0; i < 5; i++) {
    Q[i] = {
        THINK: 0,
        WAIT: 0,
        EAT: 0
    };
}

const alpha = 0.1;
const gamma = 0.9;
const epsilon = 0.2;

/* ================= SIM STATE ================= */

let running = false;
let timer = null;

let totalMeals = 0;
let steps = 0;

const waitTime = [0, 0, 0, 0, 0];

const forkUsed = [false, false, false, false, false];
const logBox = document.getElementById("log");

function addLog(text) {
    const time = new Date().toLocaleTimeString();
    logBox.innerHTML += `\n[${time}] ${text}`;
    logBox.scrollTop = logBox.scrollHeight;
}

/* ================= RL FUNCTIONS ================= */

function chooseAction(i) {

    // exploration
    if (Math.random() < epsilon) {
        return actions[Math.floor(Math.random() * actions.length)];
    }

    // exploitation
    let bestAction = "THINK";
    let bestValue = -999;

    for (let a of actions) {
        if (Q[i][a] > bestValue) {
            bestValue = Q[i][a];
            bestAction = a;
        }
    }

    return bestAction;
}

function getReward(action, eatingCount, index) {

    if (action === "EAT") {

        // nếu ăn được và đang chờ lâu → bonus fairness
        if (waitTime[index] > 5) {
            return 15; // ưu tiên người chờ lâu
        }

        if (eatingCount > 2) return -10;

        return 10;
    }

    if (action === "WAIT") {
        return 1 + waitTime[index] * 0.2; // chờ lâu → được ưu tiên nhẹ
    }

    return 0;
}

function updateQ(i, action, reward) {
    Q[i][action] =
        Q[i][action] +
        alpha * (reward - Q[i][action]);
}

/* ================= MAIN LOOP ================= */

function updateSimulation() {

    let eatingCount = 0;

    for (let i = 0; i < 5; i++) {
    waitTime[i]++;
}
    
    forkUsed.fill(false);
    forks.forEach(f => f.classList.remove("fork-active"));

    // reset forks
    forks.forEach(f => f.classList.remove("fork-active"));

    let actionsTaken = [];

    philosophers.forEach((p, index) => {

        p.classList.remove("thinking", "waiting", "eating");

        const action = chooseAction(index);
        actionsTaken[index] = action;

        if (action === "EAT") {

    const leftFork = index;
    const rightFork = (index + 1) % 5;

    // kiểm tra fork có rảnh không
    if (!forkUsed[leftFork] && !forkUsed[rightFork]) {

        forkUsed[leftFork] = true;
        forkUsed[rightFork] = true;

        forks[leftFork].classList.add("fork-active");
        forks[rightFork].classList.add("fork-active");

        p.classList.add("eating");

        eatingCount++;
        totalMeals++;

        addLog(`Philosopher ${index} is EATING`);

    } else {
        // không lấy được fork → bị ép WAIT
        p.classList.add("waiting");
        addLog(`Philosopher ${index} failed to eat (fork busy)`);
    }
}

        else if (action === "WAIT") {
            p.classList.add("waiting");
            addLog(`Philosopher ${index} is WAITING`);
        }

        else {
            p.classList.add("thinking");
            addLog(`Philosopher ${index} is THINKING`);
        }
    });

    // RL UPDATE (reward after step)
    philosophers.forEach((_, i) => {
        const action = actionsTaken[i];
        const reward = getReward(action, eatingCount);
        updateQ(i, action, reward);
    });

    steps++;

    document.getElementById("totalMeals").textContent = totalMeals;
    document.getElementById("steps").textContent = steps;
    document.getElementById("eatingNow").textContent = eatingCount;
    document.getElementById("efficiency").textContent =
        Math.round((eatingCount / 5) * 100) + "%";
}

/* ================= CONTROL ================= */

function startSimulation() {
    if (running) return;
    running = true;

    const speed = Number(document.getElementById("speed").value);

    timer = setInterval(updateSimulation, 1200 - speed * 100);
}

function resetSimulation() {

    clearInterval(timer);
    running = false;

    totalMeals = 0;
    steps = 0;

    philosophers.forEach(p => {
        p.classList.remove("thinking", "waiting", "eating");
        p.classList.add("thinking");
    });

    document.getElementById("totalMeals").textContent = 0;
    document.getElementById("steps").textContent = 0;
    document.getElementById("eatingNow").textContent = 0;
    document.getElementById("efficiency").textContent = "0%";

    logBox.innerHTML = "Simulation reset.";

    // reset Q-table
    for (let i = 0; i < 5; i++) {
        Q[i] = { THINK: 0, WAIT: 0, EAT: 0 };
    }
}

/* ================= EVENTS ================= */

document.getElementById("startBtn")
    .addEventListener("click", startSimulation);

document.getElementById("resetBtn")
    .addEventListener("click", resetSimulation);

document.getElementById("speed")
    .addEventListener("input", e => {
        document.getElementById("speedValue").textContent =
            e.target.value + "x";
    });

resetSimulation();