import React, { createContext, useContext, useState } from "react";
import axios from "axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("ch_token"));
  const [user, setUser]   = useState(
    JSON.parse(localStorage.getItem("ch_user") || "null")
  );

  const login = async (username, password) => {
    const res = await axios.post("/api/auth/login", { username, password });
    const { token: t, user: u } = res.data;
    localStorage.setItem("ch_token", t);
    localStorage.setItem("ch_user", JSON.stringify(u));
    setToken(t);
    setUser(u);
    // Configurer le header par défaut d'axios
    axios.defaults.headers.common["Authorization"] = `Bearer ${t}`;
    return u;
  };

  const logout = () => {
    localStorage.removeItem("ch_token");
    localStorage.removeItem("ch_user");
    delete axios.defaults.headers.common["Authorization"];
    setToken(null);
    setUser(null);
  };

  // Initialiser le header axios si token existe
  if (token) {
    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
