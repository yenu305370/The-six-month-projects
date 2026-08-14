// Addis Market shop list 
// task Manager

const form = document.getElementById('add-form');
const nameInput = document.getElementById('name');
const priceInput = document.getElementById('price');
const categoryGroup = document.getElementById('category-group');
const imageSelect = document.getElementById('image-select');
const submitBtn = document.getElementById('submit-btn');

const modeMarketBtn = document.getElementById('mode-market');
const modeTaskBtn = document.getElementById('mode-task');
const filterBtns = document.querySelectorAll('.filter-btn');

const list = document.getElementById('list');
const countDisplay = document.getElementById('count');
const totalPriceDisplay = document.getElementById('total-price');


let currentMode = 'market'; 
let currentFilter = 'all';  


modeMarketBtn.addEventListener('click', () => setMode('market'));
modeTaskBtn.addEventListener('click', () => setMode('task'));

function setMode(mode) {
  currentMode = mode;
  if (mode === 'market')
     {
    modeMarketBtn.classList.add('active');

    modeTaskBtn.classList.remove('active');
    
    priceInput.style.display = 'block';
    priceInput.setAttribute('required', 'true');
    categoryGroup.style.display = 'block';
    nameInput.placeholder = 'Item name (e.g., Teff)';
    submitBtn.textContent = 'Add Market Item';
    
  } else {
    modeTaskBtn.classList.add('active');
    modeMarketBtn.classList.remove('active');
    priceInput.style.display = 'none';
    priceInput.removeAttribute('required');
    categoryGroup.style.display = 'none';
    nameInput.placeholder = 'Task description (e.g., Call electrician)';
    submitBtn.textContent = 'Add Task';
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = nameInput.value.trim();
  if (!name) return;

  const li = document.createElement('li');
  li.dataset.type = currentMode;

 if (currentMode === 'market') {
  const price = Number.parseFloat(priceInput.value) || 0;
  const icon = imageSelect.value;
  li.dataset.price = price;

  li.innerHTML = `
    <div class="item-icon">${icon}</div>
    <div class="item-details">
      <span class="item-title">${name}</span>
      <span class="item-sub">${price.toFixed(2)} ETB</span>
    </div>
    <button class="delete-btn" type="button">Remove</button>
  `;
} else {
    li.innerHTML = `
      <div class="item-icon"> </div>
      <div class="item-details">
        <span class="item-title">${name}</span>
        <span class="item-sub">Task Errand</span>
      </div>
      <button class="delete-btn" type="button">Remove</button>
    `;
  }

  
  const details = li.querySelector('.item-details');
  details.addEventListener('click', () => {
    li.classList.toggle('done');
    updateSummary();
  });
  
  const deleteBtn = li.querySelector('.delete-btn');
  deleteBtn.addEventListener('click', () => {
    li.remove();
    updateSummary();
  });

  list.appendChild(li);

  
  nameInput.value = '';
  priceInput.value = '';
  updateSummary();
});

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    updateSummary();
  });
});


function updateSummary() {
  const allItems = list.querySelectorAll('li');
  let remainingCount = 0;
  let remainingPrice = 0;

  allItems.forEach((li) => {
    const type = li.dataset.type;
    const isDone = li.classList.contains('done');
    const price = Number.parseFloat(li.dataset.price) || 0;

    
    if (currentFilter === 'all' || currentFilter === type) {
      li.style.display = 'flex';
    } else {
      li.style.display = 'none';
    }

    
    if (!isDone) {
      remainingCount++;
      if (type === 'market') {
        remainingPrice += price;
      }
    }
  });

  countDisplay.textContent = `${remainingCount} remaining`;
  totalPriceDisplay.textContent = `Total: ${remainingPrice.toFixed(2)} ETB`;
}