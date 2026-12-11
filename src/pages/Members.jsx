import { useEffect, useMemo, useState } from "react";
import {
  Plus, RefreshCw, Search, Pencil, Power, X, Users, AlertCircle, Save
} from "lucide-react";
import { memberAPI } from "../services/api";

const emptyForm = {
  member_id: "",
  full_name: "",
  phone: "",
  email: "",
  address: "",
};

export default function Members() {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [form, setForm] = useState(emptyForm);

  async function loadMembers() {
    setLoading(true);
    setError("");
    try {
      const data = await memberAPI.getAll({ q: search, status });
      setMembers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load members");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(loadMembers, 250);
    return () => clearTimeout(timer);
  }, [search, status]);

  const counts = useMemo(() => ({
    total: members.length,
    active: members.filter((m) => m.is_active).length,
    inactive: members.filter((m) => !m.is_active).length,
  }), [members]);

  function openAdd() {
    setEditingMember(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function openEdit(member) {
    setEditingMember(member);
    setForm({
      member_id: member.member_id || "",
      full_name: member.full_name || "",
      phone: member.phone || "",
      email: member.email || "",
      address: member.address || "",
    });
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingMember(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const payload = {
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        address: form.address.trim() || null,
      };
      if (editingMember) {
        await memberAPI.update(editingMember.member_id, payload);
        setMessage("Member details updated.");
      } else {
        await memberAPI.create({
          ...payload,
          member_id: form.member_id.trim().toUpperCase(),
        });
        setMessage("Member registered successfully.");
      }
      closeForm();
      await loadMembers();
    } catch (err) {
      setError(err.message || "Unable to save member");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(member) {
    const action = member.is_active ? "deactivate" : "activate";
    if (!window.confirm(`Are you sure you want to ${action} ${member.full_name}?`)) return;
    setError("");
    setMessage("");
    try {
      await memberAPI.update(member.member_id, { is_active: !member.is_active });
      setMessage(`Member ${action}d successfully.`);
      await loadMembers();
    } catch (err) {
      setError(err.message || "Unable to update member status");
    }
  }

  return (
    <div className="members-page">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2><Users size={21} /> Library Members</h2>
            <p>Register members and manage their contact details and status.</p>
          </div>
          <div className="books-actions">
            <button className="refresh-button" onClick={loadMembers} disabled={loading}>
              <RefreshCw size={16} /> Refresh
            </button>
            <button className="primary-button" onClick={openAdd}>
              <Plus size={17} /> Register Member
            </button>
          </div>
        </div>

        {message && <div className="message success">{message}</div>}
        {error && <div className="message error"><AlertCircle size={17} />{error}</div>}

        <div className="staff-summary">
          <div className="staff-summary-card"><span>Members shown</span><strong>{counts.total}</strong></div>
          <div className="staff-summary-card"><span>Active</span><strong>{counts.active}</strong></div>
          <div className="staff-summary-card"><span>Inactive</span><strong>{counts.inactive}</strong></div>
        </div>

        <div className="books-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search Member ID, name or phone..."
            />
          </div>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All members</option>
            <option value="active">Active only</option>
            <option value="inactive">Inactive only</option>
          </select>
          <span className="books-count">{loading ? "Loading..." : `${members.length} records`}</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Member ID</th><th>Full Name</th><th>Phone</th><th>Email</th>
                <th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6">Loading members...</td></tr>
              ) : members.length === 0 ? (
                <tr><td colSpan="6">No members found.</td></tr>
              ) : members.map((member) => (
                <tr key={member.member_id}>
                  <td className="book-id">{member.member_id}</td>
                  <td>{member.full_name}</td>
                  <td>{member.phone}</td>
                  <td>{member.email || "—"}</td>
                  <td>
                    <span className={`status-badge ${member.is_active ? "available" : "inactive"}`}>
                      {member.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <div className="book-row-actions">
                      <button className="icon-button edit" title="Edit member" onClick={() => openEdit(member)}>
                        <Pencil size={16} />
                      </button>
                      <button className="icon-button" title={member.is_active ? "Deactivate member" : "Activate member"} onClick={() => toggleStatus(member)}>
                        <Power size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="modal-overlay">
          <div className="book-modal">
            <div className="modal-heading">
              <div>
                <h2>{editingMember ? "Edit Member" : "Register Member"}</h2>
                <p>{editingMember ? "Update member contact details." : "Enter the new library member's details."}</p>
              </div>
              <button className="icon-button" onClick={closeForm}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              {!editingMember && (
                <div className="form-group">
                  <label>Member ID *</label>
                  <input value={form.member_id} onChange={(e) => setForm({ ...form, member_id: e.target.value })} placeholder="Example: MEM001" required maxLength={40} />
                </div>
              )}
              <div className="form-group">
                <label>Full Name *</label>
                <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required minLength={2} maxLength={120} />
              </div>
              <div className="form-group">
                <label>Phone Number *</label>
                <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required minLength={7} maxLength={20} />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} maxLength={120} />
              </div>
              <div className="form-group">
                <label>Address</label>
                <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={3} maxLength={500} />
              </div>
              {error && <div className="message error"><AlertCircle size={16} />{error}</div>}
              <div className="modal-actions">
                <button type="button" className="refresh-button" onClick={closeForm}>Cancel</button>
                <button type="submit" className="primary-button" disabled={saving}>
                  <Save size={16} /> {saving ? "Saving..." : editingMember ? "Save Changes" : "Register Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
