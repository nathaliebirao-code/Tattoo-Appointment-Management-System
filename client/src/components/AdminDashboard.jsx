import { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../data/api";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function getErrorMessage(error) {
  return error.response?.data?.error || error.message || "The request failed.";
}

export default function AdminDashboard({
  localUsers,
  appointments,
  tattooStyles,
  styleLoadError,
  onRemoveLocalUser,
  onAddTattooStyle,
  onRemoveTattooStyle,
}) {
  const [databaseUsers, setDatabaseUsers] = useState([]);
  const [userLoadError, setUserLoadError] = useState("");
  const [newStyle, setNewStyle] = useState("");
  const [deletingUserId, setDeletingUserId] = useState(null);
  const [isSavingStyle, setIsSavingStyle] = useState(false);
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/users`);
        if (!Array.isArray(res.data)) {
          throw new Error("The users response was invalid.");
        }
        setDatabaseUsers(res.data);
        setUserLoadError("");
      } catch (error) {
        setUserLoadError(`Could not load accounts from MongoDB: ${getErrorMessage(error)}`);
      }
    };
    fetchUsers();
  }, []);

  const databaseEmails = new Set(
    databaseUsers.map((user) => user.email?.toLowerCase()).filter(Boolean)
  );
  const users = [
    ...databaseUsers.map((user) => ({ ...user, accountSource: "MongoDB" })),
    ...localUsers
      .filter((user) => !databaseEmails.has(user.email?.toLowerCase()))
      .map((user) => ({ ...user, accountSource: "Demo" })),
  ];
  const clients = users.filter((user) => Number(user.user_type_id) === 1);
  const artists = users.filter((user) => Number(user.user_type_id) === 2);
  const managedUsers = [...clients, ...artists];
  const pendingAppointments = appointments.filter(
    (appointment) => appointment.status?.toLowerCase() === "pending"
  );
  const recentAppointments = [...appointments]
    .sort(
      (left, right) =>
        new Date(right.start_datetime || 0).getTime() -
        new Date(left.start_datetime || 0).getTime()
    )
    .slice(0, 5);

  const handleDeleteUser = async (user) => {
    if (user.accountSource === "Demo") {
      if (
        !window.confirm(
          `Remove the demo account for ${user.first_name} ${user.last_name}? It will be removed for this session only.`
        )
      ) {
        return;
      }
      onRemoveLocalUser(user.user_id);
      setSuccessMessage("Demo account removed for this session.");
      setActionError("");
      return;
    }

    const id = user._id || user.user_id;
    if (id == null) {
      setActionError("This account has no database ID and cannot be removed.");
      return;
    }
    if (
      !window.confirm(
        `Remove the account for ${user.first_name} ${user.last_name}? This cannot be undone.`
      )
    ) {
      return;
    }

    setDeletingUserId(id);
    setActionError("");
    setSuccessMessage("");
    try {
      await axios.delete(`${API_BASE_URL}/users/${encodeURIComponent(id)}`);
      setDatabaseUsers((currentUsers) =>
        currentUsers.filter(
          (item) => item._id !== user._id && item.user_id !== user.user_id
        )
      );
      setSuccessMessage("Account removed.");
    } catch (error) {
      setActionError(`Could not remove the account: ${getErrorMessage(error)}`);
    } finally {
      setDeletingUserId(null);
    }
  };

  const handleAddStyle = async (event) => {
    event.preventDefault();
    const name = newStyle.trim();
    if (!name) return;

    setIsSavingStyle(true);
    setActionError("");
    setSuccessMessage("");
    try {
      await onAddTattooStyle(name);
      setNewStyle("");
      setSuccessMessage(`Added "${name}" to tattoo styles.`);
    } catch (error) {
      setActionError(`Could not add the style: ${getErrorMessage(error)}`);
    } finally {
      setIsSavingStyle(false);
    }
  };

  const handleRemoveStyle = async (name) => {
    if (
      !window.confirm(
        `Remove "${name}" from the style filters? Designs using it will remain under All designs.`
      )
    ) {
      return;
    }

    setIsSavingStyle(true);
    setActionError("");
    setSuccessMessage("");
    try {
      await onRemoveTattooStyle(name);
      setSuccessMessage(`Removed "${name}" from tattoo styles.`);
    } catch (error) {
      setActionError(`Could not remove the style: ${getErrorMessage(error)}`);
    } finally {
      setIsSavingStyle(false);
    }
  };

  return (
    <section className="admin-dashboard">
      <header className="admin-dashboard-header">
        <div>
          <span className="eyebrow">STUDIO MANAGEMENT</span>
          <h1 className="serif-heading">Admin dashboard.</h1>
          <p className="muted-copy">
            Manage studio accounts and tattoo styles, and review appointments.
          </p>
        </div>
      </header>

      {(actionError || userLoadError || styleLoadError) && (
        <p className="error-banner" role="alert">
          {actionError || userLoadError || styleLoadError}
        </p>
      )}
      {successMessage && (
        <p className="admin-success-message" role="status">
          {successMessage}
        </p>
      )}

      <div className="admin-stat-grid">
        <article className="admin-stat-card">
          <span className="muted-small">Total appointments</span>
          <strong>{appointments.length}</strong>
        </article>
        <article className="admin-stat-card">
          <span className="muted-small">Pending appointments</span>
          <strong>{pendingAppointments.length}</strong>
        </article>
        <article className="admin-stat-card">
          <span className="muted-small">Clients</span>
          <strong>{clients.length}</strong>
        </article>
        <article className="admin-stat-card">
          <span className="muted-small">Artists</span>
          <strong>{artists.length}</strong>
        </article>
      </div>

      <div className="admin-dashboard-grid">
        <section className="card">
          <div className="admin-section-heading">
            <div>
              <span className="eyebrow">BOOKINGS</span>
              <h2 className="serif-subheading">Recent appointments</h2>
            </div>
            <span className="muted-small">{appointments.length} total</span>
          </div>
          {recentAppointments.length === 0 ? (
            <p className="empty-state">No appointments have been booked yet.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Artist</th>
                    <th>Start</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAppointments.map((appointment) => (
                    <tr key={appointment._id || appointment.appointment_id}>
                      <td>{appointment.client_id ?? "—"}</td>
                      <td>{appointment.artist_id ?? "—"}</td>
                      <td>{formatDate(appointment.start_datetime)}</td>
                      <td>
                        <span
                          className={`badge badge-${appointment.status?.toLowerCase() || "pending"}`}
                        >
                          {appointment.status || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card">
          <div className="admin-section-heading">
            <div>
              <span className="eyebrow">ACCOUNTS</span>
              <h2 className="serif-subheading">Studio users</h2>
            </div>
            <span className="muted-small">{managedUsers.length} total</span>
          </div>
          <p className="muted-small">
            MongoDB accounts are removed permanently. Demo accounts are removed
            for this session only.
          </p>
          {managedUsers.length === 0 ? (
            <p className="empty-state">No client or artist accounts have been added.</p>
          ) : (
            <div className="admin-user-list">
              {managedUsers.map((user) => (
                <div
                  className="admin-user-row"
                  key={user._id || `${user.accountSource}-${user.user_id ?? user.email}`}
                >
                  <div>
                    <strong>
                      {[user.first_name, user.last_name].filter(Boolean).join(" ") ||
                        user.email}
                    </strong>
                    <span className="muted-small">{user.email}</span>
                  </div>
                  <span className="admin-user-type">
                    {Number(user.user_type_id) === 2 ? "Artist" : "Client"} ·{" "}
                    {user.accountSource}
                  </span>
                  <button
                    type="button"
                    className="btn-delete"
                    disabled={deletingUserId === (user._id || user.user_id)}
                    onClick={() => handleDeleteUser(user)}
                  >
                    {deletingUserId === (user._id || user.user_id)
                      ? "Removing…"
                      : "Remove"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card admin-style-card">
          <div className="admin-section-heading">
            <div>
              <span className="eyebrow">GALLERY FILTERS</span>
              <h2 className="serif-subheading">Tattoo styles</h2>
            </div>
            <span className="muted-small">{tattooStyles.length} styles</span>
          </div>
          <form className="admin-style-form" onSubmit={handleAddStyle}>
            <div className="form-group">
              <label htmlFor="new-tattoo-style">Add a style</label>
              <input
                id="new-tattoo-style"
                type="text"
                maxLength={60}
                value={newStyle}
                onChange={(event) => setNewStyle(event.target.value)}
                placeholder="e.g. Neo-traditional"
                required
              />
            </div>
            <button type="submit" className="btn-gold" disabled={isSavingStyle}>
              Add style
            </button>
          </form>
          <p className="muted-small">
            Removing a style only removes its gallery filter. Existing designs stay
            visible under All designs.
          </p>
          {tattooStyles.length === 0 ? (
            <p className="empty-state">No tattoo styles have been added.</p>
          ) : (
            <div className="admin-style-list">
              {tattooStyles.map((style) => (
                <div className="admin-style-row" key={style}>
                  <span>{style}</span>
                  <button
                    type="button"
                    className="btn-delete"
                    disabled={isSavingStyle}
                    onClick={() => handleRemoveStyle(style)}
                  >
                    Remove style
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
