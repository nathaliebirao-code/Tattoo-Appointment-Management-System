import { useState, useEffect } from "react";
import axios from "axios";
import DesignGallery from "./components/DesignGallery";
import AppointmentForm from "./components/AppointmentForm";
import AppointmentTable from "./components/AppointmentTable";
import AuthForm from "./components/AuthForm";
import AdminDashboard from "./components/AdminDashboard";
import { API_BASE_URL } from "./data/api";
import { DEFAULT_TATTOO_STYLES } from "./data/tattooStyles";
import "./App.css";

const API_URL = `${API_BASE_URL}/appointments`;

const INITIAL_USERS = [
  {
    user_id: 1,
    user_type_id: 1,
    first_name: "Alex",
    last_name: "Rivera",
    email: "alex@example.com",
    password: "1234",
  },
  {
    user_id: 101,
    user_type_id: 2,
    first_name: "Kai",
    last_name: "Mendoza",
    email: "kai@studio.com",
    password: "1234",
  },
  {
    user_id: 0,
    user_type_id: 3,
    username: "admin",
    first_name: "Admin",
    last_name: "Account",
    email: "admin@studio.local",
    password: "admin123",
  },
];

const SAMPLE_APPOINTMENTS = [
  {
    appointment_id: 1,
    client_id: 1,
    artist_id: 101,
    design_id: 10,
    payment_type_id: 1,
    start_datetime: "2026-12-09T13:00",
    end_datetime: "2026-12-09T16:00",
    status: "Confirmed",
    deposit_required: 1500,
    amount_paid: 1500,
    payment_date: "2026-11-26T10:30",
    payment_method: "Credit / debit card",
  },
];

export default function App() {
  const [activePage, setActivePage] = useState("login"); // designs | appointment | login | register | admin
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [appointments, setAppointments] = useState([]);
  const [tattooStyles, setTattooStyles] = useState(DEFAULT_TATTOO_STYLES);
  const [styleLoadError, setStyleLoadError] = useState("");
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [preselectedDesign, setPreselectedDesign] = useState(null);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await axios.get(API_URL);
        setAppointments(res.data);
      } catch {
        setAppointments(SAMPLE_APPOINTMENTS);
      }
    };
    fetchAppointments();
  }, []);

  useEffect(() => {
    const fetchTattooStyles = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/tattoo-styles`);
        if (!Array.isArray(res.data.styles)) {
          throw new Error("The tattoo styles response was invalid.");
        }
        setTattooStyles(res.data.styles);
        setStyleLoadError("");
      } catch (error) {
        setStyleLoadError(
          error.response?.data?.error ||
            "Could not load tattoo styles from the backend. Showing default styles."
        );
      }
    };
    fetchTattooStyles();
  }, []);

  const handleRegisterUser = (newUser) => {
    const nextUserId =
      users.length > 0 ? Math.max(...users.map((u) => u.user_id || 0)) + 1 : 1;
    setUsers((prev) => [...prev, { ...newUser, user_id: nextUserId }]);
  };

  const handleRemoveLocalUser = (userId) => {
    setUsers((prev) => prev.filter((user) => user.user_id !== userId));
  };

  const handleAddTattooStyle = async (name) => {
    const res = await axios.post(`${API_BASE_URL}/tattoo-styles`, { name });
    if (!Array.isArray(res.data.styles)) {
      throw new Error("The tattoo styles response was invalid.");
    }
    setTattooStyles(res.data.styles);
    setStyleLoadError("");
    return res.data.styles;
  };

  const handleRemoveTattooStyle = async (name) => {
    const res = await axios.delete(
      `${API_BASE_URL}/tattoo-styles/${encodeURIComponent(name)}`
    );
    if (!Array.isArray(res.data.styles)) {
      throw new Error("The tattoo styles response was invalid.");
    }
    setTattooStyles(res.data.styles);
    setStyleLoadError("");
    return res.data.styles;
  };

  const handleSaveAppointment = async (data) => {
    if (editingAppointment) {
      const id = editingAppointment._id || editingAppointment.appointment_id;
      try {
        const res = await axios.put(`${API_URL}/${id}`, data);
        setAppointments((prev) =>
          prev.map((item) => ((item._id || item.appointment_id) === id ? res.data : item))
        );
      } catch {
        setAppointments((prev) =>
          prev.map((item) =>
            (item._id || item.appointment_id) === id ? { ...item, ...data } : item
          )
        );
      }
      setEditingAppointment(null);
    } else {
      try {
        const res = await axios.post(API_URL, data);
        setAppointments((prev) => [...prev, res.data]);
      } catch {
        const nextId =
          appointments.length > 0
            ? Math.max(...appointments.map((a) => Number(a.appointment_id) || 0)) + 1
            : 1;
        setAppointments((prev) => [...prev, { ...data, appointment_id: nextId }]);
      }
    }
  };

  const handleDeleteAppointment = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
    } catch {
      // Local state fallback
    }
    setAppointments((prev) =>
      prev.filter((item) => (item._id || item.appointment_id) !== id)
    );
  };

  if (activePage === "login" || activePage === "register") {
    return (
      <AuthForm
        key={activePage}
        initialMode={activePage}
        registeredUsers={users}
        onRegisterUser={handleRegisterUser}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setActivePage(Number(user.user_type_id) === 3 ? "admin" : "appointment");
        }}
        onBackToDesigns={() => setActivePage("designs")}
      />
    );
  }

  return (
    <div className="studio-shell">
      <nav className="top-navbar">
        <div className="brand-mark" onClick={() => setActivePage("designs")}>
          <strong>INK / STUDIO</strong>
          <span>TATTOO APPOINTMENT SYSTEM</span>
        </div>

        <div className="nav-links">
          {Number(currentUser?.user_type_id) === 3 && (
            <button
              type="button"
              className={`nav-link ${activePage === "admin" ? "active" : ""}`}
              onClick={() => setActivePage("admin")}
            >
              Admin dashboard
            </button>
          )}
          <button
            type="button"
            className={`nav-link ${activePage === "designs" ? "active" : ""}`}
            onClick={() => setActivePage("designs")}
          >
            Designs
          </button>
          <button
            type="button"
            className={`nav-link ${activePage === "appointment" ? "active" : ""}`}
            onClick={() => setActivePage("appointment")}
          >
            Appointment
          </button>
        </div>

        <div className="nav-actions">
          {currentUser ? (
            <>
              <span className="user-greeting">Hi, {currentUser.first_name}</span>
              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  setCurrentUser(null);
                  setActivePage("login");
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="nav-link"
                onClick={() => setActivePage("login")}
              >
                Login
              </button>
              <button
                type="button"
                className="btn-gold"
                onClick={() => setActivePage("register")}
              >
                Register →
              </button>
            </>
          )}
        </div>
      </nav>

      <main className="studio-main">
        {activePage === "admin" && Number(currentUser?.user_type_id) === 3 ? (
          <AdminDashboard
            localUsers={users}
            appointments={appointments}
            tattooStyles={tattooStyles}
            styleLoadError={styleLoadError}
            onRemoveLocalUser={handleRemoveLocalUser}
            onAddTattooStyle={handleAddTattooStyle}
            onRemoveTattooStyle={handleRemoveTattooStyle}
          />
        ) : activePage === "designs" ? (
          <DesignGallery
            styles={tattooStyles}
            styleLoadError={styleLoadError}
            onSelectDesign={(design) => {
              setPreselectedDesign(design);
              setActivePage("appointment");
            }}
          />
        ) : (
          <>
            <AppointmentForm
              onSubmitAppointment={handleSaveAppointment}
              editingAppointment={editingAppointment}
              onCancelEdit={() => setEditingAppointment(null)}
              preselectedDesign={preselectedDesign}
              currentUser={currentUser}
            />

            <AppointmentTable
              appointments={appointments}
              onEdit={(appt) => setEditingAppointment(appt)}
              onDelete={handleDeleteAppointment}
            />
          </>
        )}
      </main>
    </div>
  );
}