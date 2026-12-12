
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ScanBarcode,
  Search,
  BookOpen,
  MapPin,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { apiRequest } from "../services/api";

export default function BarcodeScanner() {
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [barcode, setBarcode] = useState("");
  const [book, setBook] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  const handleScan = async (e) => {
    e.preventDefault();

    const code = barcode.trim();

    if (!code) {
      setMessage("Please enter or scan a barcode.");
      setMessageType("error");
      return;
    }

    setLoading(true);
    setBook(null);
    setMessage("");

    try {
      const data = await apiRequest(
        `/books/barcode/${encodeURIComponent(code)}`
      );

      setBook(data);
      setMessage("Book found successfully.");
      setMessageType("success");

      setHistory((previous) =>
        [
          {
            barcode: data.barcode,
            title: data.title,
            time: new Date().toLocaleTimeString(),
          },
          ...previous.filter(
            (item) => item.barcode !== data.barcode
          ),
        ].slice(0, 5)
      );

      setBarcode("");
    } catch (error) {
      setMessage(error.message || "Unable to connect to the server.");
      setMessageType("error");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="scanner-page">
      <section className="panel scanner-panel">
        <div className="panel-heading">
          <div>
            <h2>Scan Book Barcode</h2>
            <p>Connect your USB barcode scanner and scan a book.</p>
          </div>
          <ScanBarcode size={28} />
        </div>

        <form className="scanner-form" onSubmit={handleScan}>
          <input
            ref={inputRef}
            type="text"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            placeholder="Scan or enter book barcode..."
            autoFocus
            disabled={loading}
          />

          <button type="submit" disabled={loading}>
            <Search size={18} />
            {loading ? "Searching..." : "Find Book"}
          </button>
        </form>

        {message && (
          <div className={`message ${messageType}`}>
            {messageType === "success" ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            {message}
          </div>
        )}
      </section>

      {book && (
        <section className="panel book-result">
          <div className="panel-heading">
            <div>
              <h2>Book Details</h2>
              <p>Record retrieved from the library database.</p>
            </div>
            <BookOpen size={28} />
          </div>

          {book.copy_id && book.status === "available" && <button className="primary-button" onClick={() => navigate("/transactions", { state: { barcode: book.barcode, mode: "issue" } })}>Issue this copy</button>}
          {book.copy_id && book.status === "issued" && <button className="primary-button" onClick={() => navigate("/transactions", { state: { barcode: book.barcode, mode: "return" } })}>Return this copy</button>}
          <div className="book-details-grid">
            <div>
              <span>Book Title</span>
              <strong>{book.title || "N/A"}</strong>
            </div>

            <div>
              <span>Author</span>
              <strong>{book.author || "Not available"}</strong>
            </div>

            <div>
              <span>Publication</span>
              <strong>{book.publication || book.publisher || "N/A"}</strong>
            </div>

            <div>
              <span>Price</span>
              <strong>
                {book.price != null ? `₹${book.price}` : "N/A"}
              </strong>
            </div>

            <div>
              <span>Barcode</span>
              <strong>{book.barcode || "N/A"}</strong>
            </div>

            <div>
              <span>Copy Status</span>
              <strong className={`status-${book.status || "unknown"}`}>
                {book.status || "Unknown"}
              </strong>
            </div>

            <div>
              <span>Shelf Location</span>
              <strong>
                <MapPin size={15} />
                {book.shelf_location || "Not assigned"}
              </strong>
            </div>

            <div>
              <span>Copy Reference</span>
              <strong>{book.copy_id || "N/A"}</strong>
            </div>
          </div>
        </section>
      )}

      <section className="panel scan-history">
        <div className="panel-heading">
          <div>
            <h2>Recent Scans</h2>
            <p>Latest five successful barcode scans.</p>
          </div>
        </div>

        {history.length === 0 ? (
          <p className="empty-activity">No books scanned yet.</p>
        ) : (
          history.map((item, index) => (
            <div className="history-row" key={`${item.barcode}-${index}`}>
              <div>
                <strong>{item.title}</strong>
                <span>{item.barcode}</span>
              </div>
              <small>{item.time}</small>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
