
import { useEffect, useState } from "react";
import { Plus, RefreshCw, Pencil, Power, X } from "lucide-react";
import { staffAPI } from "../services/api";

export default function Staff() {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);

  const [form, setForm] = useState({
    full_name: "",
    username: "",
    password: "",
    role: "librarian",
  });

  const loadStaff = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await staffAPI.getAll();
      setStaffList(data);
    } catch (err) {
      setError(err.message || "Unable to load staff accounts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const openAddModal = () => {
    setEditingStaff(null);
    setForm({
      full_name: "",
      username: "",
      password: "",
      role: "librarian",
    });
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEditModal = (staff) => {
    setEditingStaff(staff);
    setForm({
      full_name: staff.full_name,
      username: staff.username,
      password: "",
      role: staff.role,
    });
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      if (editingStaff) {
        await staffAPI.update(editingStaff.staff_id, {
          full_name: form.full_name,
          role: form.role,
        });
        setSuccess("Staff account updated successfully.");
      } else {
        await staffAPI.create({
          full_name: form.full_name,
          username: form.username,
          password: form.password,
          role: "librarian",
        });
        setSuccess("Librarian account created successfully.");
      }

      setShowModal(false);
      await loadStaff();
    } catch (err) {
      setError(err.message || "Operation failed");
    }
  };

  const toggleStatus = async (staff) => {
    const action = staff.is_active ? "deactivate" : "activate";

    if (!window.confirm(`Are you sure you want to ${action} this account?`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await staffAPI.update(staff.staff_id, {
        is_active: !staff.is_active,
      });

      setSuccess(`Account ${action}d successfully.`);
      await loadStaff();
    } catch (err) {
      setError(err.message || "Unable to update account status");
    }
  };

  return (
    <div className="staff-page">
      <div className="staff-header">
        <div>
          <h1>Staff Management</h1>
          <p>Manage administrator and librarian accounts.</p>
        </div>

        <div className="staff-actions">
          <button onClick={loadStaff} className="staff-secondary-btn">
            <RefreshCw size={16} /> Refresh
          </button>

          <button onClick={openAddModal} className="staff-primary-btn">
            <Plus size={17} /> Add Librarian
          </button>
        </div>
      </div>

      {error && <div className="staff-alert error">{error}</div>}
      {success && <div className="staff-alert success">{success}</div>}

      <div className="staff-summary">
        <div className="staff-summary-card">
          <span>Total Staff</span>
          <strong>{staffList.length}</strong>
        </div>

        <div className="staff-summary-card">
          <span>Active Accounts</span>
          <strong>
            {staffList.filter((staff) => staff.is_active).length}
          </strong>
        </div>

        <div className="staff-summary-card">
          <span>Inactive Accounts</span>
          <strong>
            {staffList.filter((staff) => !staff.is_active).length}
          </strong>
        </div>
      </div>

      <div className="staff-table-card">
        <div className="staff-table-heading">
          <h2>Staff Accounts</h2>
          <span>{staffList.length} accounts</span>
        </div>

        {loading ? (
          <p className="staff-message">Loading staff accounts...</p>
        ) : staffList.length === 0 ? (
          <p className="staff-message">No staff accounts found.</p>
        ) : (
          <div className="staff-table-wrapper">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {staffList.map((staff) => (
                  <tr key={staff.staff_id}>
                    <td>{staff.full_name}</td>
                    <td>{staff.username}</td>
                    <td>
                      <span className={`staff-role ${staff.role}`}>
                        {staff.role}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`staff-status ${
                          staff.is_active ? "active" : "inactive"
                        }`}
                      >
                        {staff.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="staff-row-actions">
                        <button
                          title="Edit staff"
                          onClick={() => openEditModal(staff)}
                          className="staff-icon-btn"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title={staff.is_active ? "Deactivate" : "Activate"}
                          onClick={() => toggleStatus(staff)}
                          className="staff-icon-btn"
                          disabled={
                            staff.staff_id ===
                            JSON.parse(
                              localStorage.getItem("libraDeskStaff") || "null"
                            )?.staff_id
                          }
                        >
                          <Power size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="staff-modal-overlay">
          <div className="staff-modal">
            <div className="staff-modal-header">
              <div>
                <h2>
                  {editingStaff ? "Edit Staff Account" : "Add Librarian"}
                </h2>
                <p>
                  {editingStaff
                    ? "Update staff account details."
                    : "Create a new librarian account."}
                </p>
              </div>

              <button
                className="staff-close-btn"
                onClick={() => setShowModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Full Name</label>
              <input
                type="text"
                value={form.full_name}
                onChange={(e) =>
                  setForm({ ...form, full_name: e.target.value })
                }
                minLength={2}
                required
              />

              {!editingStaff && (
                <>
                  <label>Username</label>
                  <input
                    type="text"
                    value={form.username}
                    onChange={(e) =>
                      setForm({ ...form, username: e.target.value })
                    }
                    minLength={3}
                    required
                  />

                  <label>Password</label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    minLength={8}
                    required
                  />
                </>
              )}

              {editingStaff && (
                <>
                  <label>Role</label>
                  <select
                    value={form.role}
                    onChange={(e) =>
                      setForm({ ...form, role: e.target.value })
                    }
                  >
                    <option value="admin">Admin</option>
                    <option value="librarian">Librarian</option>
                  </select>
                </>
              )}

              <div className="staff-modal-actions">
                <button
                  type="button"
                  className="staff-secondary-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="staff-primary-btn">
                  {editingStaff ? "Save Changes" : "Create Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
