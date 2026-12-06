import { createContext, useContext, useState, useEffect } from "react";

const AppContext = createContext();

const API_URL = "http://localhost:4000";

export function AppProvider({ children }) {
  const [theme, setTheme] = useState("dark");
  const [streak, setStreak] = useState(12);
  const [admin, setAdmin] = useState(null);
  const [adminChecked, setAdminChecked] = useState(false);

  useEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);

  // Check whether an administrator is logged in
  async function checkAdmin() {
    try {
      const response = await fetch(`${API_URL}/api/admin/me`, {
        credentials: "include",
      });

      if (!response.ok) {
        setAdmin(null);
        return null;
      }

      const result = await response.json();
      setAdmin(result.admin);
      return result.admin;
    } catch (error) {
      console.error("Could not check administrator status:", error);
      setAdmin(null);
      return null;
    } finally {
      setAdminChecked(true);
    }
  }

  // Check the login session when the application opens
  useEffect(() => {
    checkAdmin();
  }, []);

  // Log out the administrator
  async function logoutAdmin() {
    try {
      const response = await fetch(`${API_URL}/api/admin/logout`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Could not log out.");
      }

      setAdmin(null);
    } catch (error) {
      console.error("Administrator logout error:", error);
      throw error;
    }
  }

  const toggleTheme = () =>
    setTheme((prev) => (prev === "light" ? "dark" : "light"));

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        streak,
        admin,
        adminChecked,
        checkAdmin,
        logoutAdmin,
        setAdmin,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useAppContext = () => useContext(AppContext);
