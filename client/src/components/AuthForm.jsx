import { useState } from "react";

const INITIAL_REGISTER = {
  user_type_id: "1",
  first_name: "",
  middle_name: "",
  last_name: "",
  gender: "Male",
  birth_date: "",
  address: "",
  email: "",
  phone_number: "",
  password: "",
};

export default function AuthForm({
  initialMode = "login",
  onLoginSuccess,
  registeredUsers,
  onRegisterUser,
  onBackToDesigns,
}) {
  const [isRegistering, setIsRegistering] = useState(initialMode === "register");
  const [roleToggle, setRoleToggle] = useState("1"); // "1" = Client, "2" = Artist
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [registerData, setRegisterData] = useState(INITIAL_REGISTER);
  const [error, setError] = useState("");

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setError("");
    const matchedUser = registeredUsers.find(
      (u) =>
        (u.email.toLowerCase() === loginEmail.trim().toLowerCase() ||
          u.username?.toLowerCase() === loginEmail.trim().toLowerCase()) &&
        u.password === loginPassword
    );

    if (!matchedUser) {
      setError("Invalid email/username or password.");
      return;
    }
    onLoginSuccess(matchedUser);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setError("");
    const exists = registeredUsers.some(
      (u) => u.email.toLowerCase() === registerData.email.trim().toLowerCase()
    );
    if (exists) {
      setError("That email is already registered.");
      return;
    }

    const newUser = {
      ...registerData,
      user_type_id: Number(roleToggle),
    };
    onRegisterUser(newUser);
    onLoginSuccess(newUser);
  };

  return (
    <div className="split-auth-container">
      <div className="split-auth-left">
        <img
          src="/images/homepage.jpg"
          alt="Tattoo studio session"
        />
        <div className="split-auth-overlay">
          <h2 className="serif-heading">
            {isRegistering ? (
              <>
                Your craft.
                <br />
                Their next chapter.
              </>
            ) : (
              <>
                Good art.
                <br />
                Great company.
              </>
            )}
          </h2>
          <p className="muted-copy">
            {isRegistering
              ? "Share your designs, manage your bookings, and make more time for what you love."
              : "Find an artist who gets you. Create something that stays with you."}
          </p>
        </div>
      </div>

      <div className="split-auth-right">
        <button type="button" className="link-muted" onClick={onBackToDesigns}>
          ← Back to designs
        </button>

        <span className="eyebrow" style={{ marginTop: "16px" }}>
          TATTOO APPOINTMENT SYSTEM
        </span>
        <h1 className="serif-heading">
          {isRegistering ? "Join the studio." : "Welcome back."}
        </h1>
        <p className="muted-copy">
          {isRegistering
            ? "Sign up to book your next piece, or list your studio profile."
            : "Your next piece is waiting for you."}
        </p>

        <div className="role-switch">
          <button
            type="button"
            className={`role-btn ${roleToggle === "1" ? "active" : ""}`}
            onClick={() => setRoleToggle("1")}
          >
            Client
          </button>
          <button
            type="button"
            className={`role-btn ${roleToggle === "2" ? "active" : ""}`}
            onClick={() => setRoleToggle("2")}
          >
            Artist
          </button>
        </div>

        {error && <p className="error-banner">{error}</p>}

        {!isRegistering ? (
          <form onSubmit={handleLoginSubmit} className="auth-form-stack">
            <div className="form-group">
              <label>Email address or username</label>
              <input
                type="text"
                autoComplete="username"
                placeholder="alex@example.com or admin"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-gold full-width">
              Log in →
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="auth-form-stack">
            <div className="form-grid">
              <div className="form-group">
                <label>First name *</label>
                <input
                  type="text"
                  name="first_name"
                  value={registerData.first_name}
                  onChange={handleRegisterChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Last name *</label>
                <input
                  type="text"
                  name="last_name"
                  value={registerData.last_name}
                  onChange={handleRegisterChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone number</label>
                <input
                  type="text"
                  name="phone_number"
                  value={registerData.phone_number}
                  onChange={handleRegisterChange}
                />
              </div>
              <div className="form-group">
                <label>Birth date</label>
                <input
                  type="date"
                  name="birth_date"
                  value={registerData.birth_date}
                  onChange={handleRegisterChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Email address *</label>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={registerData.email}
                onChange={handleRegisterChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Password *</label>
              <input
                type="password"
                name="password"
                placeholder="Create a strong password"
                value={registerData.password}
                onChange={handleRegisterChange}
                required
              />
            </div>

            <button type="submit" className="btn-gold full-width">
              Create {roleToggle === "2" ? "artist" : "client"} account →
            </button>
          </form>
        )}

        <p className="auth-switch">
          {isRegistering ? "Already have an account?" : "New to the studio?"}{" "}
          <button
            type="button"
            className="link-gold"
            onClick={() => {
              setIsRegistering(!isRegistering);
              setError("");
            }}
          >
            {isRegistering ? "Log in" : "Create an account"}
          </button>
        </p>
      </div>
    </div>
  );
}