
import {
  createContext,
  useState,
  useEffect,
} from "react";

import API from "../services/api";

export const AuthContext = createContext();

export function AuthProvider({ children }) {

  // Store logged-in user
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("smartcare_user");

    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      localStorage.removeItem("smartcare_user");
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  // Restore login session after page refresh
  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const response = await API.get("/auth/me");

        setUser(response.data.user);

        localStorage.setItem(
          "smartcare_user",
          JSON.stringify(response.data.user)
        );

      } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("smartcare_user");

        setUser(null);

      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  // Save user session
  const saveUserSession = (data) => {
    localStorage.setItem("token", data.token);

    localStorage.setItem(
      "smartcare_user",
      JSON.stringify(data.user)
    );

    setUser(data.user);
    setLoading(false);
  };

  // Update user information after profile edit
  const updateUser = (updatedUser) => {
    localStorage.setItem(
      "smartcare_user",
      JSON.stringify(updatedUser)
    );

    setUser(updatedUser);
  };

  // Login
  const login = async (email, password) => {
    const response = await API.post("/auth/login", {
      email,
      password,
    });

    saveUserSession(response.data);

    return response.data.user;
  };

  // Register
  const register = async (userData) => {
    const response = await API.post("/auth/register", userData);

    saveUserSession(response.data);

    return response.data.user;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("smartcare_user");

    setUser(null);
    setLoading(false);
  };

  // Check authentication
  const isAuthenticated = Boolean(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        updateUser,
        loading,
        isAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
