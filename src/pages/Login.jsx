import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Archive, User, Eye, EyeOff, CheckCircle2, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [status, setStatus] = useState("form");

  const handleLogin = () => {
    if (username === "admin" && password === "123") {
      setStatus("success");
      login();
      setTimeout(() => navigate("/"), 1200);
    } else {
      setStatus("error");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md border border-gray-200 rounded-xl shadow-sm p-8">
          <div className="flex flex-col items-center mb-6">
            <div className="w-12 h-12 bg-blue-900 rounded-lg flex items-center justify-center mb-3">
              <Archive className="text-white" size={22} />
            </div>
            <h1 className="text-xl font-bold text-blue-900">InventoryPro</h1>
            <p className="text-[10px] tracking-widest text-gray-400 font-medium">ENTERPRISE ERP</p>
          </div>

          {status === "success" && (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 mx-auto flex items-center justify-center mb-4">
                <CheckCircle2 className="text-emerald-500" size={28} />
              </div>
              <h2 className="text-lg font-bold text-gray-900">Login successful! Welcome back.</h2>
              <p className="text-sm text-gray-500 mt-2">You are being redirected to your dashboard...</p>
            </div>
          )}

          {status !== "success" && (
            <>
              {status === "error" && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-md px-3 py-2.5 mb-5">
                  <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={16} />
                  <p className="text-xs text-red-600">
                    Invalid credentials. Please check your username and password and try again.
                  </p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                    Username
                  </label>
                  <div className="relative mt-1">
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Enter your enterprise ID"
                      className="w-full border border-gray-300 rounded-md text-sm pl-3 pr-9 py-2.5"
                    />
                    <User size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                      Password
                    </label>
                    <button className="text-xs font-semibold text-blue-900 hover:underline">
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative mt-1">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="••••••••••••"
                      className="w-full border border-gray-300 rounded-md text-sm pl-3 pr-9 py-2.5"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                  Remember this device for 30 days
                </label>

                <button
                  onClick={handleLogin}
                  className="w-full py-3 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800"
                >
                  Log In
                </button>
              </div>
            </>
          )}

          <p className="text-center text-[11px] text-gray-400 mt-6">
            Unauthorized access is strictly prohibited. | v2.4.1-enterprise
          </p>
        </div>
      </div>

      <div className="bg-gray-50 border-t border-gray-200 py-4 text-center">
        <p className="text-xs text-gray-400">© 2024 InventoryPro Enterprise ERP. All rights reserved.</p>
      </div>
    </div>
  );
}