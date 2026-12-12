import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { RefreshCw, Search, BookUp, BookDown, AlertCircle } from "lucide-react";
import { transactionAPI } from "../services/api";

export default function IssueReturn() {
  const location = useLocation();
  const [mode, setMode] = useState(location.state?.mode || "issue");
  const [memberId, setMemberId] = useState("");
  const [barcode, setBarcode] = useState(location.state?.barcode || "");
  const [loanDays, setLoanDays] = useState(14);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("issued");
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");

  async function loadTransactions() {
    setLoading(true);
    setError("");
    try {
      const rows = await transactionAPI.getAll({ q: search, status });
      setTransactions(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setError(err.message || "Unable to load transactions");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(loadTransactions, 250);
    return () => clearTimeout(timer);
  }, [search, status]);

  async function handleFinePayment(item) {
    if (!window.confirm("Record full fine payment of ₹" + Number(item.fine_amount || 0).toFixed(2) + "?")) return;
    setSaving(true); setError(""); setMessage("");
    try {
      const result = await transactionAPI.payFine(item.transaction_id, paymentMethod);
      setMessage(result.message || "Fine payment recorded.");
      await loadTransactions();
    } catch (err) { setError(err.message || "Unable to record fine payment"); }
    finally { setSaving(false); }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const result = mode === "issue"
        ? await transactionAPI.issue({
            member_id: memberId.trim(),
            barcode: barcode.trim(),
            loan_days: Number(loanDays),
          })
        : await transactionAPI.returnBook(barcode.trim());
      setMessage(result.message || "Operation completed.");
      setBarcode("");
      if (mode === "issue") setMemberId("");
      await loadTransactions();
    } catch (err) {
      setError(err.message || "Transaction failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="books-page">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2><BookUp size={21} /> Book Issue / Return</h2>
            <p>Issue registered physical copies to active members and record returns.</p>
          </div>
          <button className="refresh-button" onClick={loadTransactions} disabled={loading}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <div className="books-toolbar">
          <div className="staff-actions">
            <button className={mode === "issue" ? "primary-button" : "refresh-button"} onClick={() => { setMode("issue"); setError(""); setMessage(""); }}>
              <BookUp size={16} /> Issue Book
            </button>
            <button className={mode === "return" ? "primary-button" : "refresh-button"} onClick={() => { setMode("return"); setError(""); setMessage(""); }}>
              <BookDown size={16} /> Return Book
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="transaction-form">
          {mode === "issue" && (
            <>
              <div className="form-group">
                <label>Member ID *</label>
                <input value={memberId} onChange={(e) => setMemberId(e.target.value)} placeholder="Scan or enter Member ID" required />
              </div>
              <div className="form-group">
                <label>Loan period (days)</label>
                <input type="number" min="1" max="90" value={loanDays} onChange={(e) => setLoanDays(e.target.value)} required />
              </div>
            </>
          )}
          <div className="form-group">
            <label>Book Copy Barcode *</label>
            <input autoFocus value={barcode} onChange={(e) => setBarcode(e.target.value)} placeholder="Scan or enter physical copy barcode" required />
          </div>
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? "Processing..." : mode === "issue" ? "Confirm Issue" : "Confirm Return"}
          </button>
        </form>

        {message && <div className="message success">{message}</div>}
        {error && <div className="message error"><AlertCircle size={17} />{error}</div>}

        <div className="books-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search member, book, barcode or transaction..." />
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="issued">Currently issued</option>
            <option value="returned">Returned</option>
            <option value="">All transactions</option>
          </select>
          <label className="payment-method-control">Payment:
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="cash">Cash</option><option value="upi">UPI</option><option value="card">Card</option>
            </select>
          </label>
          <span className="books-count">{loading ? "Loading..." : `${transactions.length} records`}</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Book</th><th>Member</th><th>Member ID</th><th>Barcode</th>
                <th>Issued</th><th>Due Date</th><th>Returned</th><th>Fine (₹)</th><th>Fine Status</th><th>Status</th><th>Payment</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="11">Loading transactions...</td></tr>
              ) : transactions.length === 0 ? (
                <tr><td colSpan="11">No transactions found.</td></tr>
              ) : transactions.map((item) => (
                <tr key={item.transaction_id}>
                  <td>{item.book_title || "—"}</td>
                  <td>{item.member_name || "—"}</td>
                  <td className="book-id">{item.member_id}</td>
                  <td className="book-id">{item.barcode}</td>
                  <td>{item.issued_at ? new Date(item.issued_at).toLocaleDateString() : "—"}</td>
                  <td>{item.due_at ? new Date(item.due_at).toLocaleDateString() : "—"}</td>
                  <td>{item.returned_at ? new Date(item.returned_at).toLocaleDateString() : "—"}</td>
                  <td>{Number(item.fine_amount || 0).toFixed(2)}</td>
                  <td>{item.fine_status || "—"}</td>
                  <td><span className={`status-badge ${item.status === "issued" ? "issued" : "available"}`}>{item.status}</span></td>
                  <td>{item.fine_status === "pending" && Number(item.fine_amount) > 0 ? <button className="primary-button" type="button" disabled={saving} onClick={() => handleFinePayment(item)}>Collect ₹{Number(item.fine_amount).toFixed(2)}</button> : item.fine_status === "paid" ? "Paid (" + (item.fine_payment_method || "—") + ")" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
