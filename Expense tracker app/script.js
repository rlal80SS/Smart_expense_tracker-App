const desc = document.getElementById('desc');
const amount = document.getElementById('amount');
const type = document.getElementById('type');
const category = document.getElementById('category');
const month = document.getElementById('month');
const addBtn = document.getElementById('addBtn');
const transactionList = document.getElementById('transactionList');
const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('income');
const expenseEl = document.getElementById('expense');
const clearBtn = document.getElementById('clearBtn');
const themeToggle = document.getElementById('themeToggle');
const filterMonth = document.getElementById('filterMonth');

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

function updateLocalStorage() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

function addTransaction() {
  const descVal = desc.value.trim();
  const amountVal = parseFloat(amount.value);
  const monthVal = month.value;

  if (!descVal || isNaN(amountVal) || amountVal <= 0 || !monthVal) return alert("Enter valid data!");

  // Adding a unique ID helps with deleting items accurately
  transactions.push({
    id: Date.now(), 
    desc: descVal,
    amount: amountVal,
    type: type.value,
    category: category.value,
    month: monthVal
  });

  desc.value = amount.value = '';
  month.value = '';
  updateLocalStorage();
  renderTransactions();
  populateFilterMonths();
}

// FIX: Delete by ID or find the correct index in the master array
function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  updateLocalStorage();
  renderTransactions();
  populateFilterMonths();
}

function clearAll() {
  if(confirm("Are you sure you want to clear all transactions?")) {
    transactions = [];
    updateLocalStorage();
    renderTransactions();
    populateFilterMonths();
  }
}

function calculateBalance(filtered = transactions) {
  const income = filtered.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const expense = filtered.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  
  balanceEl.textContent = `₹${income - expense}`;
  incomeEl.textContent = `₹${income}`;
  expenseEl.textContent = `₹${expense}`;
  
  return { income, expense }; // Return as object for easier access
}

function renderTransactions() {
  const selectedMonth = filterMonth.value;
  const filtered = selectedMonth === 'all' ? transactions : transactions.filter(t => t.month === selectedMonth);
  
  transactionList.innerHTML = '';
  filtered.forEach((t) => {
    const li = document.createElement('li');
    li.className = t.type;
    // FIX: Pass the unique ID to the delete function
    li.innerHTML = `
      <span>${t.desc} [${t.category}] - ₹${t.amount}</span>
      <button onclick="deleteTransaction(${t.id})">x</button>
    `;
    transactionList.appendChild(li);
  });

  const totals = calculateBalance(filtered);
  updateCharts(filtered, totals);
}

function populateFilterMonths() {
  const currentSelection = filterMonth.value;
  const months = [...new Set(transactions.map(t => t.month))];
  filterMonth.innerHTML = `<option value="all">All Months</option>` + 
    months.map(m => `<option value="${m}" ${m === currentSelection ? 'selected' : ''}>${m}</option>`).join('');
}

// Theme toggle
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  themeToggle.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
});

// Charts
const pieCtx = document.getElementById('pieChart').getContext('2d');
const barCtx = document.getElementById('barChart').getContext('2d');
let pieChart, barChart;

function updateCharts(filtered, totals) {
  const categories = [...new Set(filtered.map(t => t.category))];
  const categorySums = categories.map(c => filtered.filter(t => t.category === c).reduce((a,b)=>a+b.amount,0));

  // FIX: Proper object nesting for Chart.js
  if(pieChart) pieChart.destroy();
  pieChart = new Chart(pieCtx, {
    type: 'doughnut',
    data: { 
      labels: categories, 
      datasets: [{ 
        data: categorySums, 
        backgroundColor: categories.map((_,i)=>`hsl(${i*50}, 70%, 50%)`)
      }]
    },
    options: { 
      responsive: true, 
      plugins: { legend: { position: 'bottom' } }, 
      animation: { animateScale: true, animateRotate: true } 
    }
  });

  if(barChart) barChart.destroy();
  barChart = new Chart(barCtx, {
    type: 'bar',
    data: { 
      labels: ['Income', 'Expense'], 
      datasets: [{
        label: 'Finance Overview', 
        data: [totals.income, totals.expense], 
        backgroundColor: ['#4caf50', '#f44336']
      }] 
    },
    options: { 
      responsive: true, 
      plugins: { legend: { display: false } } 
    }
  });
}

// Event Listeners
addBtn.addEventListener('click', addTransaction);
clearBtn.addEventListener('click', clearAll);
filterMonth.addEventListener('change', renderTransactions);

// Initial Load
renderTransactions();
populateFilterMonths();