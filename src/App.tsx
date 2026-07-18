import React, { useState, useEffect } from "react";
import { User } from "./types";
import LoginScreen from "./components/LoginScreen";
import AdminDashboard from "./components/AdminDashboard";
import LecturerDashboard from "./components/LecturerDashboard";
import StudentDashboard from "./components/StudentDashboard";
import { Loader } from "./components/UIComponents";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [sessionChecking, setSessionChecking] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const savedToken = localStorage.getItem("aspire_token");
      if (!savedToken || savedToken === "undefined" || savedToken === "null") {
        localStorage.removeItem("aspire_token");
        setSessionChecking(false);
        return;
      }

      try {
        const res = await fetch("/api/auth/me", {
          headers: {
            Authorization: `Bearer ${savedToken}`
          }
        });

        if (res.ok) {
          const userData = await res.json();
          setUser(userData);
          setToken(savedToken);
        } else {
          // Token is invalid/expired
          localStorage.removeItem("aspire_token");
        }
      } catch (err) {
        console.error("Gagal melakukan pengecekan sesi:", err);
      } finally {
        setSessionChecking(false);
      }
    };

    checkSession();
  }, []);

  const handleLoginSuccess = (userData: User, userToken: string) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem("aspire_token", userToken);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("aspire_token");
  };

  if (sessionChecking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader label="Memeriksa sesi login Anda..." />
      </div>
    );
  }

  // Route based on logged-in user role
  if (!user || !token) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  switch (user.role) {
    case "ADMIN":
      return <AdminDashboard user={user} token={token} onLogout={handleLogout} />;
    case "LECTURER":
      return <LecturerDashboard user={user} token={token} onLogout={handleLogout} />;
    case "STUDENT":
      return <StudentDashboard user={user} token={token} onLogout={handleLogout} />;
    default:
      return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }
}
