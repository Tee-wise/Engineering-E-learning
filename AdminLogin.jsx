import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { ShieldCheck, Lock, User } from "lucide-react";

const API_URL = "http://localhost:4000";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { checkAdmin } = useAppContext();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/admin/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Login failed.");
      }

      await checkAdmin();

      navigate("/");
    } catch (error) {
      setMessage(error.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-page">
      <form className="admin-login-card" onSubmit={handleLogin}>
        <div className="admin-login-icon">
          <ShieldCheck size={32} />
        </div>

        <h1>Administrator Login</h1>
        <p>Sign in to manage CampusLearn learning materials.</p>

        <label htmlFor="admin-username">Username</label>
        <div className="admin-input-wrap">
          <User size={18} />
          <input
            id="admin-username"
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Enter your username"
            autoComplete="username"
            required
          />
        </div>

        <label htmlFor="admin-password">Password</label>
        <div className="admin-input-wrap">
          <Lock size={18} />
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />
        </div>

        {message && (
          <p className="admin-login-message" role="alert">
            {message}
          </p>
        )}

        <button
          type="submit"
          className="admin-login-button"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}
