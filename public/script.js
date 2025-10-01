const addBtn = document.getElementById("addExpenseBtn");
const formContainer = document.getElementById("expenseForm");
const saveBtn = document.getElementById("saveExpenseBtn");
const cancelBtn = document.getElementById("cancelBtn");
const tbody = document.querySelector("#expenseTable tbody");
const totalEl = document.getElementById("total");

function currency(n){ return Number(n || 0).toFixed(2); }
function createRowHtml(exp){
  return `
    <tr data-id="${exp.id}">
      <td>${exp.date}</td>
      <td>${(exp.description||"")}</td>
      <td>${(exp.category||"")}</td>
      <td>$${currency(exp.amount)}</td>
      <td><button class="delete-btn">🗑</button></td>
    </tr>
  `;
}

async function loadExpenses(){
  try{
    const res = await fetch("/api/todos");
    if(!res.ok) throw new Error(`Server returned ${res.status}`);
    const data = await res.json();
    renderExpenses(data);
  } catch(err){
    console.error("loadExpenses error:", err);
    renderExpenses([]);
    alert("Server bilan bog'lanishda xato.");
  }
}

function renderExpenses(list){
  tbody.innerHTML = "";
  let sum = 0;
  (list || []).forEach(exp => {
    sum += Number(exp.amount || 0);
    tbody.insertAdjacentHTML("beforeend", createRowHtml(exp));
  });
  totalEl.textContent = currency(sum);
}

saveBtn.addEventListener("click", async (e) => {
  e.preventDefault();
  const date = document.getElementById("date").value;
  const amount = document.getElementById("amount").value;
  const category = document.getElementById("category").value;
  const description = document.getElementById("description").value;

  if(!date || !amount || !category){
    alert("Iltimos: Date, Amount va Category maydonlarini to'ldiring.");
    return;
  }

  const payload = { date, amount: Number(amount), category, description };

  try{
    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if(!res.ok){
      const err = await res.text();
      throw new Error(`POST failed: ${res.status} ${err}`);
    }
    const created = await res.json()
    tbody.insertAdjacentHTML("afterbegin", createRowHtml(created));

    const prev = Number(totalEl.textContent) || 0;
    totalEl.textContent = currency(prev + Number(created.amount || 0));

    document.getElementById("date").value = "";
    document.getElementById("amount").value = "";
    document.getElementById("category").value = "";
    document.getElementById("description").value = "";
    formContainer.classList.add("hidden");

  } catch(err){
    console.error("Save error:", err);
    alert("Saqlashda xato. Konsolni tekshiring.");
  }
});

tbody.addEventListener("click", async (e) => {
  const btn = e.target.closest(".delete-btn");
  if(!btn) return;
  const tr = btn.closest("tr");
  const id = tr.dataset.id;
  if(!confirm("O'chirasizmi?")) return;

  try{
    const res = await fetch(`/api/todos/${encodeURIComponent(id)}`, { method: "DELETE" });
    if(!res.ok) throw new Error(`Delete failed ${res.status}`)

    const amountText = tr.querySelector("td:nth-child(4)").textContent.replace(/[^0-9.]/g,'')
    const amount = Number(amountText || 0)
    tr.remove()
    const prev = Number(totalEl.textContent) || 0
    totalEl.textContent = currency(Math.max(0, prev - amount))
  } catch(err){
    console.error("Delete error:", err)
    alert("O'chirishda xato. Konsolni tekshiring.")
  }
})

addBtn.addEventListener("click", () => formContainer.classList.remove("hidden"))
cancelBtn.addEventListener("click", () => formContainer.classList.add("hidden"))

loadExpenses()
