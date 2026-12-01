const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const balanceDisplay = document.getElementById("balance");
const incomeDisplay = document.getElementById("income");
const expenseDisplay = document.getElementById("expense");

const transactionList = document.getElementById("transaction-list");
const emptyMessage = document.getElementById("empty-message");
const filterInput = document.getElementById("filter");

let transactions = [];

try {
    const savedData = localStorage.getItem("myTransactions");
    const parsedData = savedData ? JSON.parse(savedData) : [];

    if (Array.isArray(parsedData)) {
        transactions = parsedData.filter(item =>
            item &&
            typeof item.id === "string" &&
            typeof item.description === "string" &&
            typeof item.amount === "number" &&
            Number.isFinite(item.amount) &&
            item.amount > 0 &&
            ["income", "expense"].includes(item.type) &&
            typeof item.category === "string" &&
            typeof item.date === "string"
        );
    }
} catch (error) {
    console.error("Could not load saved transactions:", error);
    transactions = [];
}

function getTodayString() {
    const today = new Date();
    return today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");
}

dateInput.value = getTodayString();

document.getElementById("current-date").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

function saveTransactions() {
    try {
        localStorage.setItem("myTransactions", JSON.stringify(transactions));
    } catch (error) {
        alert("Your browser could not save the transactions. Check available storage.");
        console.error("Could not save transactions:", error);
    }
}

function formatCurrency(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    });
}

function updateSummary() {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(transaction => {
        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else {
            totalExpense += transaction.amount;
        }
    });

    const balance = totalIncome - totalExpense;

    incomeDisplay.textContent = formatCurrency(totalIncome);
    expenseDisplay.textContent = formatCurrency(totalExpense);
    balanceDisplay.textContent = formatCurrency(balance);
}

function formatDisplayDate(isoDate) {
    const parsed = new Date(isoDate + "T00:00:00");
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function displayTransactions() {
    transactionList.innerHTML = "";

    const selectedFilter = filterInput.value;

    const filteredTransactions = transactions.filter(transaction =>
        selectedFilter === "all" || transaction.type === selectedFilter
    );

    emptyMessage.style.display =
        filteredTransactions.length === 0 ? "block" : "none";

    filteredTransactions
        .slice()
        .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
        .forEach(transaction => {
            const row = document.createElement("tr");

            const descriptionCell = document.createElement("td");
            descriptionCell.textContent = transaction.description;
            descriptionCell.className = "desc-cell";

            const categoryCell = document.createElement("td");
            const categoryBadge = document.createElement("span");
            categoryBadge.textContent = transaction.category;
            categoryBadge.className = "category-badge";
            categoryCell.appendChild(categoryBadge);

            const dateCell = document.createElement("td");
            dateCell.textContent = formatDisplayDate(transaction.date);
            dateCell.className = "date-cell";

            const typeCell = document.createElement("td");
            const typeBadge = document.createElement("span");
            typeBadge.textContent =
                transaction.type === "income" ? "Income" : "Expense";
            typeBadge.className = `type-badge ${transaction.type}`;
            typeCell.appendChild(typeBadge);

            const amountCell = document.createElement("td");
            const sign = transaction.type === "income" ? "+" : "-";
            amountCell.textContent = sign + formatCurrency(transaction.amount);
            amountCell.className =
                (transaction.type === "income" ? "income-text" : "expense-text") +
                " text-right";

            const actionCell = document.createElement("td");
            actionCell.className = "text-right";
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.type = "button";

            deleteButton.addEventListener("click", () => {
                deleteTransaction(transaction.id);
            });

            actionCell.appendChild(deleteButton);

            row.append(
                descriptionCell,
                categoryCell,
                dateCell,
                typeCell,
                amountCell,
                actionCell
            );

            transactionList.appendChild(row);
        });
}

form.addEventListener("submit", function (event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (
        !description ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !date ||
        !["income", "expense"].includes(type)
    ) {
        alert("Please enter valid transaction details.");
        return;
    }

    const transaction = {
        id: crypto.randomUUID(),
        description,
        amount,
        type,
        category,
        date
    };

    transactions.push(transaction);
    saveTransactions();
    updateSummary();
    displayTransactions();

    form.reset();
    dateInput.value = getTodayString();
});

function deleteTransaction(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    transactions = transactions.filter(transaction => transaction.id !== id);

    saveTransactions();
    updateSummary();
    displayTransactions();
}

filterInput.addEventListener("change", displayTransactions);

updateSummary();
displayTransactions();

console.log("Expense Calculator is ready!");
