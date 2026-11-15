
import { useEffect, useState } from "react";
import {
  BookOpen,
  Search,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  AlertCircle,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const emptyForm = {
  book_id: "",
  title: "",
  author: "",
  publication: "",
  price: "",
  barcode: "",
};

export default function Books() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  async function fetchBooks() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/books/`);

      if (!response.ok) {
        throw new Error("Unable to retrieve books.");
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid inventory response.");
      }

      setBooks(data);
    } catch (err) {
      console.error("Books loading error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBooks();
  }, []);

  function openAddForm() {
    setEditingBook(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function openEditForm(book) {
    setEditingBook(book);

    setForm({
      book_id: book.book_id || "",
      title: book.title || "",
      author: book.author || "",
      publication: book.publication || "",
      price: book.price ?? "",
      barcode: book.barcode || "",
    });

    setError("");
    setMessage("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingBook(null);
    setForm(emptyForm);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        title: form.title.trim(),
        author: form.author.trim(),
        publication: form.publication.trim() || null,
        price: form.price === "" ? null : Number(form.price),
        barcode: form.barcode.trim(),
      };

      let url = `${API_URL}/books/`;
      let method = "POST";

      if (editingBook) {
        url = `${API_URL}/books/${encodeURIComponent(
          editingBook.book_id
        )}`;
        method = "PUT";
      } else {
        payload.book_id = form.book_id.trim();
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to save book.");
      }

      setMessage(data.message || "Book saved successfully.");
      closeForm();
      await fetchBooks();
    } catch (err) {
      console.error("Book save error:", err);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(book) {
    const confirmed = window.confirm(
      `Are you sure you want to remove "${book.title}" (${book.book_id}) from inventory?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/books/${encodeURIComponent(book.book_id)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to remove book.");
      }

      setMessage(data.message || "Book removed successfully.");
      await fetchBooks();
    } catch (err) {
      console.error("Book delete error:", err);
      setError(err.message);
    }
  }

  const filteredBooks = books
    .filter((book) => {
      const query = search.toLowerCase();

      return (
        String(book.book_id || book.isbn || "").toLowerCase().includes(query) ||
        String(book.title || "").toLowerCase().includes(query) ||
        String(book.author || "").toLowerCase().includes(query) ||
        String(book.publication || book.publisher || "").toLowerCase().includes(query) ||
        String(book.barcode || "").toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      const bookNoA = String(a.book_id || a.isbn || "").trim();
      const bookNoB = String(b.book_id || b.isbn || "").trim();

      return bookNoA.localeCompare(bookNoB, undefined, {
        numeric: true,
        sensitivity: "base",
      });
    });

  return (
    <div className="books-page">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>
              <BookOpen size={21} />
              Book Inventory
            </h2>
            <p>Browse, manage and search your library catalogue.</p>
          </div>

          <div className="books-actions">
            <button
              className="refresh-button"
              onClick={fetchBooks}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button className="primary-button" onClick={openAddForm}>
              <Plus size={17} />
              Add Book
            </button>
          </div>
        </div>

        {message && <div className="message success">{message}</div>}

        {error && (
          <div className="message error">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        <div className="books-toolbar">
          <div className="search-box">
            <Search size={17} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by title, author, book ID or barcode..."
            />
          </div>

          <span className="books-count">
            {loading
              ? "Loading..."
              : `${filteredBooks.length} of ${books.length} records`}
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Book ID</th>
                <th>Book Title</th>
                <th>Author</th>
                <th>Publication</th>
                <th>Price</th>
                <th>Barcode</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8">Loading book inventory...</td>
                </tr>
              ) : error && books.length === 0 ? (
                <tr>
                  <td colSpan="8">Unable to load inventory.</td>
                </tr>
              ) : filteredBooks.length === 0 ? (
                <tr>
                  <td colSpan="8">No matching books found.</td>
                </tr>
              ) : (
                filteredBooks.map((book) => (
                  <tr key={book._id || book.book_id || book.isbn}>
                    <td className="book-id">
                      {book.book_id || book.isbn || "N/A"}
                    </td>

                    <td>{book.title || "N/A"}</td>
                    <td>{book.author || "N/A"}</td>
                    <td>{book.publication || book.publisher || "N/A"}</td>
                    <td>{book.price ?? "N/A"}</td>
                    <td className="book-id">{book.barcode || "N/A"}</td>

                    <td>
                      <span className={`status-badge ${book.status || "unknown"}`}>
                        {book.status || "Unknown"}
                      </span>
                    </td>

                    <td>
                      <div className="book-row-actions">
                        <button
                          className="icon-button edit"
                          title="Edit book"
                          onClick={() => openEditForm(book)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="icon-button delete"
                          title="Remove book"
                          onClick={() => handleDelete(book)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="modal-overlay">
          <div className="book-modal">
            <div className="modal-heading">
              <div>
                <h2>{editingBook ? "Update Book" : "Add New Book"}</h2>
                <p>
                  {editingBook
                    ? "Modify the selected book details."
                    : "Enter the details of the new physical book."}
                </p>
              </div>

              <button className="icon-button" onClick={closeForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {!editingBook && (
                <div className="form-group">
                  <label>Book ID *</label>
                  <input
                    name="book_id"
                    value={form.book_id}
                    onChange={handleChange}
                    placeholder="Example: DJ 100"
                    required
                    maxLength={50}
                  />
                </div>
              )}

              <div className="form-group">
                <label>Book Title *</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter book title"
                  required
                  minLength={2}
                  maxLength={200}
                />
              </div>

              <div className="form-group">
                <label>Author *</label>
                <input
                  name="author"
                  value={form.author}
                  onChange={handleChange}
                  placeholder="Enter author name"
                  required
                  maxLength={200}
                />
              </div>

              <div className="form-group">
                <label>Publication</label>
                <input
                  name="publication"
                  value={form.publication}
                  onChange={handleChange}
                  placeholder="Enter publication"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price</label>
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="Enter price"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="form-group">
                  <label>Barcode *</label>
                  <input
                    name="barcode"
                    value={form.barcode}
                    onChange={handleChange}
                    placeholder="Enter barcode"
                    required
                    maxLength={100}
                  />
                </div>
              </div>

              {error && (
                <div className="message error">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="refresh-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving
                    ? "Saving..."
                    : editingBook
                    ? "Update Book"
                    : "Save Book"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
