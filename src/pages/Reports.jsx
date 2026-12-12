import { useState } from "react";
import { FileBarChart, RefreshCw, Download, AlertCircle } from "lucide-react";
import { apiRequest } from "../services/api";

const reportTypes = [
  { value: "transactions", label: "Issue / Return History" },
  { value: "overdue", label: "Overdue Books" },
  { value: "fines", label: "Fine Collection" },
  { value: "members", label: "Member Activity" },
];

export default function Reports() {
  const [type, setType] = useState("transactions");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [memberId, setMemberId] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [data, setData] = useState({ count: 0, items: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runReport() {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (type === "transactions") {
        if (startDate) params.set("start_date", startDate);
        if (endDate) params.set("end_date", endDate);
      }
      if (type === "members" && memberId.trim()) params.set("member_id", memberId.trim());
      if (type === "fines" && paymentStatus) params.set("payment_status", paymentStatus);
      const query = params.toString();
      const result = await apiRequest("/reports/" + type + (query ? "?" + query : ""));
      setData(result);
    } catch (err) {
      setError(err.message || "Unable to generate report");
    } finally {
      setLoading(false);
    }
  }

  function exportCsv() {
    const rows = data.items || [];
    if (!rows.length) return;
    const columns = ["transaction_id", "book_title", "member_name", "member_id", "barcode", "issued_at", "due_at", "returned_at", "status", "overdue_days", "fine_amount", "fine_status", "fine_paid_amount", "fine_payment_method"];
    const csvCell = (value) => '"' + String(value ?? "").replaceAll('"', '""') + '"';
    const lines = [columns.join(","), ...rows.map(row => columns.map(key => csvCell(row[key])).join(","))];
    const blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "libradesk-" + type + "-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  const rows = data.items || [];
  return (
    <div className="books-page">
      <section className="panel">
        <div className="panel-heading">
          <div><h2><FileBarChart size={21} /> Reports</h2><p>Generate circulation, overdue, fine and member activity reports.</p></div>
          <button className="refresh-button" onClick={runReport} disabled={loading}><RefreshCw size={16} /> Generate</button>
        </div>
        <div className="books-toolbar report-filters">
          <label>Report
            <select value={type} onChange={e => { setType(e.target.value); setData({count:0,items:[]}); }}>
              {reportTypes.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
          {type === "transactions" && <>
            <label>From <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} /></label>
            <label>To <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} /></label>
          </>}
          {type === "members" && <label>Member ID <input value={memberId} onChange={e => setMemberId(e.target.value)} placeholder="Optional member ID" /></label>}
          {type === "fines" && <label>Payment status
            <select value={paymentStatus} onChange={e => setPaymentStatus(e.target.value)}>
              <option value="">All</option><option value="pending">Pending</option><option value="paid">Paid</option>
            </select>
          </label>}
          <button className="primary-button" onClick={runReport} disabled={loading}>{loading ? "Generating..." : "Run Report"}</button>
          <button className="refresh-button" onClick={exportCsv} disabled={!rows.length}><Download size={16} /> Export CSV</button>
        </div>
        {error && <div className="message error"><AlertCircle size={17} />{error}</div>}
        <div className="report-summary">
          <strong>{data.count || 0}</strong> records
          {type === "fines" && <span>Pending: ₹{Number(data.pending_amount || 0).toFixed(2)} · Collected: ₹{Number(data.collected_amount || 0).toFixed(2)}</span>}
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Book</th><th>Member</th><th>Member ID</th><th>Barcode</th><th>Issued</th><th>Due</th><th>Returned</th><th>Status</th><th>Fine</th><th>Fine Status</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="10">Loading report...</td></tr> :
                rows.length === 0 ? <tr><td colSpan="10">No records. Select filters and run a report.</td></tr> :
                rows.map((row, index) => <tr key={row.transaction_id || index}>
                  <td>{row.book_title || "—"}</td><td>{row.member_name || "—"}</td><td>{row.member_id || "—"}</td>
                  <td>{row.barcode || "—"}</td><td>{row.issued_at ? new Date(row.issued_at).toLocaleDateString() : "—"}</td>
                  <td>{row.due_at ? new Date(row.due_at).toLocaleDateString() : "—"}</td>
                  <td>{row.returned_at ? new Date(row.returned_at).toLocaleDateString() : "—"}</td>
                  <td>{row.status || "—"}</td><td>₹{Number(row.fine_amount || 0).toFixed(2)}</td><td>{row.fine_status || "—"}</td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
