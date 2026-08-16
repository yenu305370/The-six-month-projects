// 1. Habesha Eatery Menu & Station Setup 
const menu = [
  {
    course: "Stage I: Traditional Drinks",
    badge: "Bar Station",
    items: [
      { id: "drk1", name: "Pure Honey Tej Wine", time: 600 },
      { id: "drk2", name: "Spiced Flaxseed Telba", time: 500 },
      { id: "drk3", name: "House Crafted Tella Beer", time: 800 }
    ]
  },
  {
    course: "Stage II: Starters & Rolls",
    badge: "Appetizer Station",
    items: [
      { id: "app1", name: "Crispy Sambusa Trio", time: 1000 },
      { id: "app2", name: "Timatim Fitfit Salad", time: 800 },
      { id: "app3", name: "Spiced Kategna with Kibbeh", time: 900 }
    ]
  },
  {
    course: "Stage III: Main Feast Platters",
    badge: "Clay Pot & Grill Station",
    items: [
      { id: "main1", name: "Doro Wat with Boiled Egg", time: 2500 },
      { id: "main2", name: "Special Sautéed Beef Tibs", time: 1800 },
      { id: "main3", name: "Kitfo Tartare with Ayib & Gomen", time: 1600 },
      { id: "main4", name: "Shiro Tegabino in Sizzling Pot", time: 1400 }
    ]
  },
  {
    course: "Stage IV: Traditional Coffee Ceremony",
    badge: "Jebena Coffee Station",
    items: [
      { id: "des1", name: "Roasting Green Coffee Beans", time: 1200 },
      { id: "des2", name: "Jebena Clay Pot Brew", time: 1500 },
      { id: "des3", name: "Roasted Popcorn & Frankincense", time: 600 }
    ]
  }
];

let activeCount = 0;
let completedCount = 0;
const totalCount = menu.reduce((acc, c) => acc + c.items.length, 0);


function updateMetrics(statusText = null) {
  document.getElementById("metric-total").textContent = totalCount;
  document.getElementById("metric-active").textContent = activeCount;
  document.getElementById("metric-completed").textContent = completedCount;
  if (statusText) {
    document.getElementById("metric-status").textContent = statusText;
  }
}

function addLog(text, type = "system") {
  const feed = document.getElementById("log-feed");
  const entry = document.createElement("div");
  entry.className = `log-entry ${type}`;
  
  const timeStr = new Date().toLocaleTimeString('en-US', { 
    hour12: false, 
    hour: "2-digit", 
    minute: "2-digit", 
    second: "2-digit" 
  });

  entry.textContent = `[${timeStr}] ${text}`;
  feed.appendChild(entry);
  feed.scrollTop = feed.scrollHeight;
}

function clearLogs() {
  document.getElementById("log-feed").innerHTML = "";
  addLog("Habesha telemetry buffer cleared.");
}

function renderMenu() {
  const grid = document.getElementById("menu-grid");
  grid.innerHTML = "";

  menu.forEach((station) => {
    const col = document.createElement("div");
    col.className = "station-column";
    col.innerHTML = `
      <div class="station-header">
        <h2>${station.course}</h2>
        <span class="station-badge">${station.badge}</span>
      </div>
      ${station.items.map(item => `
        <div class="item-card" id="card-${item.id}">
          <div class="item-top">
            <span class="item-title">${item.name}</span>
            <span class="item-time-pill">${item.time}ms</span>
          </div>
          <div class="item-middle">
            <span class="item-status idle" id="status-${item.id}"> Queued</span>
            <button class="btn-cook-single" id="btn-${item.id}" onclick="cookSingle('${item.id}')">Cook</button>
          </div>
          <div class="progress-rail">
            <div class="progress-thumb" id="prog-${item.id}"></div>
          </div>
        </div>
      `).join("")}
    `;
    grid.appendChild(col);
  });

  updateMetrics("Ready");
}


function prepareItem(item) {
  return new Promise((resolve) => {
    const card = document.getElementById(`card-${item.id}`);
    const status = document.getElementById(`status-${item.id}`);
    const progress = document.getElementById(`prog-${item.id}`);
    const singleBtn = document.getElementById(`btn-${item.id}`);

    if (singleBtn) singleBtn.disabled = true

    card.className = "item-card cooking";
    status.className = "item-status cooking";
    status.textContent = " Cooking...";

    activeCount++;
    updateMetrics("Cooking");
    addLog(`Station fired: ${item.name}`, "cooking");
    
    progress.style.transitionDuration = `${item.time}ms`;
    progress.style.width = "100%";

    setTimeout(() => {
      card.className = "item-card ready";
      status.className = "item-status ready";
      status.textContent = "✓ Plated on Injera";
      progress.classList.add("done");

      activeCount--;
      completedCount++;
      updateMetrics(completedCount === totalCount ? "Feast Served" : "In Service");

      addLog(`✓ Plated: ${item.name} (${item.time}ms)`, "ready");
      resolve(item.name);
    }, item.time);
  });
}

async function cookSingle(id) {
  let target = null;
  for (const c of menu) {
    target = c.items.find(it => it.id === id);
    if (target) break;
  }
  if (target) {
    await prepareItem(target);
  }
}

async function runRestaurantService() {
  const startBtn = document.getElementById("start-btn");
  const resetBtn = document.getElementById("reset-btn");

  startBtn.disabled = true;
  resetBtn.disabled = true;

  addLog(" Habesha Feast Initiated: Serving Drinks & Appetizers...", "course");

  for (let i = 0; i < menu.length; i++) {
    const course = menu[i];
    if (i > 0) {
      addLog(` Advancing Service: Preparing ${course.course}...`, "course");
    }
    
    const coursePromises = course.items.map(item => prepareItem(item));
    const results = await Promise.all(coursePromises);

    addLog(` Course Plated & Served: ${results.join(", ")}`, "course");
  }

  addLog(" Full Habesha Feast & Coffee Ceremony Complete! Enjoy your meal!", "finish");
  startBtn.disabled = false;
  resetBtn.disabled = false;
}

function resetBoard() {
  activeCount = 0;
  completedCount = 0;
  document.getElementById("log-feed").innerHTML = "";
  renderMenu();
  addLog("Kitchen reset. Ready for the next Habesha Feast order.", "system");
  document.getElementById("start-btn").disabled = false;
  document.getElementById("reset-btn").disabled = false;
}


renderMenu();