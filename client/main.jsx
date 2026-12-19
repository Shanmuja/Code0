import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../style.css";

function localDay() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function loanStatus(loan) {
  if (loan.returnedAt) return "Returned";
  return loan.dueDate < localDay() ? "Overdue" : "Open";
}

function App() {
  const [loans, setLoans] = useState([]);
  const [filter, setFilter] = useState("All");
  const [item, setItem] = useState("");
  const [borrower, setBorrower] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [returning, setReturning] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    try {
      const response = await fetch("/api/loans");
      if (!response.ok) throw new Error("Could not refresh loans.");
      setLoans(await response.json());
      setError("");
    } catch (err) { setError(err.message); }
  }

  useEffect(() => { load(); }, []);

  async function addLoan(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/loans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item, borrower, dueDate })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not add loan.");
      setItem(""); setBorrower(""); setDueDate("");
      setNotice("Loan added.");
      await load();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function returnLoan(id) {
    if (returning) return;
    setReturning(id);
    setError("");
    try {
      const response = await fetch(`/api/loans/${id}/return`, { method: "PATCH" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not mark loan returned.");
      await load();
    } catch (err) { setError(err.message); }
    finally { setReturning(""); }
  }

  const open = loans.filter((loan) => !loan.returnedAt).length;
  const overdue = loans.filter((loan) => !loan.returnedAt && loan.dueDate < localDay()).length;
  const returned = loans.filter((loan) => loan.returnedAt).length;
  const visible = loans.filter((loan) => {
    if (filter === "All") return true;
    return loanStatus(loan) === filter;
  });

  return <main>
    <header className="hero">
      <div className="eyebrow">EQUIPMENT DESK</div>
      <h1>Borrow Board</h1>
      <p>See who borrowed what, when it's due, and what came back.</p>
    </header>
    <section className="stats" aria-label="Loan summary">
      <div><b>{open}</b><span>Open</span></div>
      <div><b>{overdue}</b><span>Overdue</span></div>
      <div><b>{returned}</b><span>Returned</span></div>
    </section>
    <div className="columns">
      <section className="panel">
        <h2>New loan</h2>
        <p className="muted">Use an alias for the borrower in this demo.</p>
        {error && <p className="error" role="alert">{error}</p>}
        {notice && <p className="notice" role="status">{notice}</p>}
        <form onSubmit={addLoan}>
          <fieldset disabled={saving}>
            <label>Item<input value={item} onChange={(event) => setItem(event.target.value)} placeholder="e.g. HDMI adapter" /></label>
            <label>Borrower<input value={borrower} onChange={(event) => setBorrower(event.target.value)} placeholder="e.g. Lab Team A" /></label>
            <label>Due date<input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></label>
          </fieldset>
          <button type="submit" disabled={saving}>{saving ? "Saving..." : "Add loan"}</button>
        </form>
      </section>
      <section className="panel">
        <div className="list-head"><h2>Loans</h2><button className="outline" onClick={load} disabled={Boolean(returning)}>Refresh</button></div>
        <div className="filters" aria-label="Filter loans">
          {["All loans", "Open", "Overdue", "Returned"].map((name) =>
            <button key={name} className="outline" aria-pressed={filter === (name === "All loans" ? "All" : name)}
              onClick={() => setFilter(name === "All loans" ? "All" : name)}>{name}</button>
          )}
        </div>
        <ul className="loans">
          {visible.map((loan) => {
            const status = loanStatus(loan);
            return <li key={loan._id}>
              <div><h3>{loan.item}</h3><p>{loan.borrower} · Due {loan.dueDate}</p></div>
              <div className="row-actions">
                <span className={`badge ${status.toLowerCase()}`}>{status}</span>
                {!loan.returnedAt && <button className="outline" disabled={Boolean(returning)} onClick={() => returnLoan(loan._id)}>
                  {returning === loan._id ? "Saving..." : "Mark returned"}
                </button>}
              </div>
            </li>;
          })}
        </ul>
      </section>
    </div>
    <footer>Local demo · MongoDB stores the loan records.</footer>
  </main>;
}

createRoot(document.getElementById("root")).render(<App />);
