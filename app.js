const defaultData = {
  goals: [
    {
      id: "goal-1",
      name: "Pay off credit card",
      category: "Financial",
      target: 3000,
      current: 1200,
      date: "2024-12-31",
    },
    {
      id: "goal-2",
      name: "Run a 5K comfortably",
      category: "Health",
      target: 5,
      current: 2,
      date: "2024-10-15",
    },
  ],
  actions: [
    {
      id: "action-1",
      title: "Transfer $200 to credit card",
      goalId: "goal-1",
      date: "2024-06-15",
      notes: "Schedule after payday.",
      completed: false,
    },
    {
      id: "action-2",
      title: "30 minute jog",
      goalId: "goal-2",
      date: "2024-06-16",
      notes: "Keep heart rate steady.",
      completed: true,
    },
  ],
  finance: {
    income: 4200,
    debt: 650,
    savings: 3000,
  },
  health: {
    steps: 8400,
    calories: 1950,
    water: 6,
    streak: 4,
    log: [
      { id: "log-1", date: "Today", steps: 8400, calories: 1950, water: 6 },
    ],
  },
};

const storageKey = "goalgetter-data";

const dom = {
  goalList: document.getElementById("goal-list"),
  actionList: document.getElementById("action-list"),
  healthLog: document.getElementById("health-log"),
  overallProgress: document.getElementById("overall-progress"),
  overallProgressBar: document.getElementById("overall-progress-bar"),
  activeGoals: document.getElementById("active-goals"),
  completedActions: document.getElementById("completed-actions"),
  incomeValue: document.getElementById("income-value"),
  debtValue: document.getElementById("debt-value"),
  savingsValue: document.getElementById("savings-value"),
  flexValue: document.getElementById("flex-value"),
  stepsValue: document.getElementById("steps-value"),
  caloriesValue: document.getElementById("calories-value"),
  waterValue: document.getElementById("water-value"),
  streakValue: document.getElementById("streak-value"),
  goalModal: document.getElementById("goal-modal"),
  actionModal: document.getElementById("action-modal"),
  financeModal: document.getElementById("finance-modal"),
  healthModal: document.getElementById("health-modal"),
  quickModal: document.getElementById("quick-modal"),
};

const goalInputs = {
  name: document.getElementById("goal-name"),
  category: document.getElementById("goal-category"),
  target: document.getElementById("goal-target"),
  current: document.getElementById("goal-current"),
  date: document.getElementById("goal-date"),
};

const actionInputs = {
  title: document.getElementById("action-title"),
  goal: document.getElementById("action-goal"),
  date: document.getElementById("action-date"),
  notes: document.getElementById("action-notes"),
};

const financeInputs = {
  income: document.getElementById("finance-income"),
  debt: document.getElementById("finance-debt"),
  savings: document.getElementById("finance-savings"),
};

const healthInputs = {
  steps: document.getElementById("health-steps"),
  calories: document.getElementById("health-calories"),
  water: document.getElementById("health-water"),
};

const quickInputs = {
  title: document.getElementById("quick-title"),
  goal: document.getElementById("quick-goal"),
};

const getData = () => {
  const stored = localStorage.getItem(storageKey);
  if (!stored) {
    localStorage.setItem(storageKey, JSON.stringify(defaultData));
    return structuredClone(defaultData);
  }
  return JSON.parse(stored);
};

const saveData = (data) => {
  localStorage.setItem(storageKey, JSON.stringify(data));
};

const formatCurrency = (value) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD" });

const calculateOverallProgress = (goals) => {
  if (!goals.length) return 0;
  const total = goals.reduce((sum, goal) => sum + goal.current / goal.target, 0);
  return Math.min(100, Math.round((total / goals.length) * 100));
};

const updateSelectOptions = (data) => {
  const options = data.goals.map(
    (goal) => `<option value="${goal.id}">${goal.name}</option>`
  );
  actionInputs.goal.innerHTML =
    options.join("") || '<option value="">No goals yet</option>';
  quickInputs.goal.innerHTML = actionInputs.goal.innerHTML;
};

const renderGoals = (data) => {
  dom.goalList.innerHTML = "";
  if (!data.goals.length) {
    dom.goalList.innerHTML = `<p class="hint">No goals yet. Add one to start tracking.</p>`;
    return;
  }

  data.goals.forEach((goal) => {
    const progress = Math.min(100, Math.round((goal.current / goal.target) * 100));
    const card = document.createElement("div");
    card.className = "goal-card";
    card.innerHTML = `
      <div>
        <h3>${goal.name}</h3>
        <div class="goal-meta">
          <span>${goal.category}</span>
          <span>Target: ${goal.target}</span>
        </div>
      </div>
      <div class="goal-progress">
        <span class="badge">${progress}%</span>
        <div class="progress-bar"><span style="width:${progress}%"></span></div>
        <input type="number" min="0" value="${goal.current}" data-goal-input="${goal.id}" />
      </div>
      <div class="goal-meta">
        <span>${goal.date ? `Target date: ${goal.date}` : "No target date"}</span>
        <span>${goal.current} / ${goal.target}</span>
      </div>
    `;
    dom.goalList.appendChild(card);
  });
};

const renderActions = (data) => {
  dom.actionList.innerHTML = "";
  if (!data.actions.length) {
    dom.actionList.innerHTML = `<p class="hint">Your action list is clear. Add your next step.</p>`;
    return;
  }

  data.actions.forEach((action) => {
    const goalName = data.goals.find((goal) => goal.id === action.goalId)?.name || "General";
    const card = document.createElement("div");
    card.className = "action-card";
    card.innerHTML = `
      <div class="action-main">
        <input type="checkbox" data-action-toggle="${action.id}" ${
          action.completed ? "checked" : ""
        } />
        <div class="action-details">
          <strong>${action.title}</strong>
          <p>${goalName} • ${action.date || "No due date"}</p>
          <p>${action.notes || "Add a note to stay clear."}</p>
        </div>
      </div>
      <button class="ghost" data-action-remove="${action.id}">Remove</button>
    `;
    dom.actionList.appendChild(card);
  });
};

const renderFinance = (data) => {
  dom.incomeValue.textContent = formatCurrency(data.finance.income);
  dom.debtValue.textContent = formatCurrency(data.finance.debt);
  dom.savingsValue.textContent = formatCurrency(data.finance.savings);
  const flex = Math.max(0, data.finance.income - data.finance.debt);
  dom.flexValue.textContent = formatCurrency(flex);
};

const renderHealth = (data) => {
  dom.stepsValue.textContent = data.health.steps.toLocaleString();
  dom.caloriesValue.textContent = data.health.calories.toLocaleString();
  dom.waterValue.textContent = data.health.water.toLocaleString();
  dom.streakValue.textContent = `${data.health.streak} days`;

  dom.healthLog.innerHTML = "";
  data.health.log.slice(0, 5).forEach((entry) => {
    const row = document.createElement("div");
    row.className = "health-entry";
    row.innerHTML = `
      <div>
        <strong>${entry.date}</strong>
        <span>Steps ${entry.steps} • Calories ${entry.calories}</span>
      </div>
      <span>Water ${entry.water} cups</span>
    `;
    dom.healthLog.appendChild(row);
  });
};

const renderSummary = (data) => {
  const progress = calculateOverallProgress(data.goals);
  dom.overallProgress.textContent = `${progress}%`;
  dom.overallProgressBar.style.width = `${progress}%`;
  dom.activeGoals.textContent = data.goals.length.toString();
  dom.completedActions.textContent = data.actions.filter((action) => action.completed).length;
};

const renderApp = (data) => {
  updateSelectOptions(data);
  renderGoals(data);
  renderActions(data);
  renderFinance(data);
  renderHealth(data);
  renderSummary(data);
};

const openModal = (modal) => {
  if (typeof modal.showModal === "function") {
    modal.showModal();
  }
};

const attachEventListeners = () => {
  document.getElementById("new-goal").addEventListener("click", () => openModal(dom.goalModal));
  document.getElementById("new-action").addEventListener("click", () => openModal(dom.actionModal));
  document.getElementById("edit-finance").addEventListener("click", () => openModal(dom.financeModal));
  document.getElementById("log-health").addEventListener("click", () => openModal(dom.healthModal));
  document.getElementById("quick-add").addEventListener("click", () => openModal(dom.quickModal));

  document.getElementById("reset-demo").addEventListener("click", () => {
    localStorage.setItem(storageKey, JSON.stringify(defaultData));
    renderApp(getData());
  });

  dom.goalModal.addEventListener("close", () => {
    if (dom.goalModal.returnValue !== "default") return;
    const data = getData();
    const newGoal = {
      id: `goal-${crypto.randomUUID()}`,
      name: goalInputs.name.value,
      category: goalInputs.category.value,
      target: Number(goalInputs.target.value),
      current: Number(goalInputs.current.value),
      date: goalInputs.date.value,
    };
    data.goals.unshift(newGoal);
    saveData(data);
    renderApp(data);
    dom.goalModal.querySelector("form").reset();
  });

  dom.actionModal.addEventListener("close", () => {
    if (dom.actionModal.returnValue !== "default") return;
    const data = getData();
    const newAction = {
      id: `action-${crypto.randomUUID()}`,
      title: actionInputs.title.value,
      goalId: actionInputs.goal.value,
      date: actionInputs.date.value,
      notes: actionInputs.notes.value,
      completed: false,
    };
    data.actions.unshift(newAction);
    saveData(data);
    renderApp(data);
    dom.actionModal.querySelector("form").reset();
  });

  dom.financeModal.addEventListener("close", () => {
    if (dom.financeModal.returnValue !== "default") return;
    const data = getData();
    data.finance = {
      income: Number(financeInputs.income.value),
      debt: Number(financeInputs.debt.value),
      savings: Number(financeInputs.savings.value),
    };
    saveData(data);
    renderApp(data);
  });

  dom.healthModal.addEventListener("close", () => {
    if (dom.healthModal.returnValue !== "default") return;
    const data = getData();
    const newEntry = {
      id: `log-${crypto.randomUUID()}`,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      steps: Number(healthInputs.steps.value),
      calories: Number(healthInputs.calories.value),
      water: Number(healthInputs.water.value),
    };
    data.health.steps = newEntry.steps;
    data.health.calories = newEntry.calories;
    data.health.water = newEntry.water;
    data.health.streak += 1;
    data.health.log.unshift(newEntry);
    saveData(data);
    renderApp(data);
    dom.healthModal.querySelector("form").reset();
  });

  dom.quickModal.addEventListener("close", () => {
    if (dom.quickModal.returnValue !== "default") return;
    const data = getData();
    const newAction = {
      id: `action-${crypto.randomUUID()}`,
      title: quickInputs.title.value,
      goalId: quickInputs.goal.value,
      date: "",
      notes: "",
      completed: false,
    };
    data.actions.unshift(newAction);
    saveData(data);
    renderApp(data);
    dom.quickModal.querySelector("form").reset();
  });

  document.addEventListener("input", (event) => {
    const input = event.target;
    if (!input.matches("[data-goal-input]")) return;
    const data = getData();
    const goal = data.goals.find((item) => item.id === input.dataset.goalInput);
    if (goal) {
      goal.current = Number(input.value);
      saveData(data);
      renderApp(data);
    }
  });

  document.addEventListener("change", (event) => {
    const checkbox = event.target;
    if (!checkbox.matches("[data-action-toggle]")) return;
    const data = getData();
    const action = data.actions.find((item) => item.id === checkbox.dataset.actionToggle);
    if (action) {
      action.completed = checkbox.checked;
      saveData(data);
      renderApp(data);
    }
  });

  document.addEventListener("click", (event) => {
    const button = event.target;
    if (!button.matches("[data-action-remove]")) return;
    const data = getData();
    data.actions = data.actions.filter((action) => action.id !== button.dataset.actionRemove);
    saveData(data);
    renderApp(data);
  });
};

const initApp = () => {
  const data = getData();
  updateSelectOptions(data);
  Object.assign(financeInputs, {
    income: financeInputs.income,
    debt: financeInputs.debt,
    savings: financeInputs.savings,
  });
  financeInputs.income.value = data.finance.income;
  financeInputs.debt.value = data.finance.debt;
  financeInputs.savings.value = data.finance.savings;
  healthInputs.steps.value = data.health.steps;
  healthInputs.calories.value = data.health.calories;
  healthInputs.water.value = data.health.water;
  renderApp(data);
  attachEventListeners();
};

initApp();
