if (!getToken()) location.href = "/login.html";

const rows = document.getElementById("loan-rows");

function loanRow(l) {
    const today = new Date().toISOString().slice(0, 10);
    const overdue = !l.returned_on && l.due_on < today;
    const status = l.returned_on ? `Returned ${l.returned_on}` : overdue ? "Overdue" : "On loan";
    const fine = l.fine ? ` · fine ₹${l.fine}` : "";

    return `<tr>
<td>${esc(l.book.title)}</td>
<td>${l.borrowed_on}</td>
<td>${l.due_on}</td>
<td class="${overdue ? "late" : ""}">${status}${fine}</td>
<td>${l.returned_on ? "" : `<button data-return-id="${l.id}">Return</button>`}</td>
</tr>`;
}

async function loadLoans() {
    try {
        const loans = await api("/loans/me");
        rows.innerHTML = loans.map(loanRow).join("") || '<tr><td colspan="5">No loans yet.</td></tr>';
    } catch (err) {
        showMessage(err.message, true);
    }
}

rows.addEventListener("click", async (event) => {
    const id = event.target.dataset.returnId;
    if (!id) return;

    try {
        const loan = await api(`/loans/${id}/return`, { method: "POST" });
        showMessage(loan.fine ? `Returned. Fine to pay: ₹${loan.fine}` : "Returned. Thank you!");
        loadLoans();
    } catch (err) {
        showMessage(err.message, true);
    }
});

loadLoans();