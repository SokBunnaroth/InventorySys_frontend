import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutGrid, Users, Package, Warehouse, ShoppingCart, BarChart3,
  UserCircle, LogOut, X, Menu, Bell, Settings, LayoutList,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { icon: LayoutGrid, label: "Dashboard", path: "/" },
  { icon: Users, label: "User Management", path: "/users" },
  { icon: Package, label: "Product Management", path: "/products" },
  { icon: Warehouse, label: "Stock Control", path: "/stock-control" },
  { icon: ShoppingCart, label: "Purchasing Management", path: "/purchasing" },
  { icon: BarChart3, label: "Reports", path: "/reports" },
];

function Sidebar({ open, onClose }) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed lg:static top-0 left-0 h-full w-64 lg:w-60 bg-white border-r border-gray-200 flex flex-col justify-between shrink-0 z-40 transform transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div>
          <div className="px-5 py-5 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-blue-900">InventoryPro</h1>
              <p className="text-[10px] tracking-widest text-gray-400 font-medium">
                ENTERPRISE ERP
              </p>
            </div>
            <button className="lg:hidden text-gray-400" onClick={onClose}>
              <X size={20} />
            </button>
          </div>
          <nav className="mt-3 px-2 space-y-1">
            {NAV_ITEMS.map(({ icon: Icon, label, path }) => (
              <NavLink
                key={label}
                to={path}
                onClick={onClose}
                className={({ isActive }) =>
                  `w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    isActive ? "bg-blue-50 text-blue-900" : "text-gray-600 hover:bg-gray-50"
                  }`
                }
              >
                <Icon size={17} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="px-2 pb-5 space-y-1 border-t border-gray-200 pt-3">
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-50">
            <UserCircle size={17} />
            Profile
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

function Header({ onMenuClick }) {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between lg:justify-end px-4 sm:px-8 gap-4 sm:gap-6 shrink-0">
      <button className="lg:hidden text-gray-600" onClick={onMenuClick}>
        <Menu size={22} />
      </button>
      <div className="flex items-center gap-4 sm:gap-6">
        <Bell size={18} className="text-gray-500 hidden sm:block" />
        <Settings size={18} className="text-gray-500 hidden sm:block" />
        <LayoutList size={18} className="text-gray-500 hidden sm:block" />
        <div className="flex items-center gap-2 sm:border-l border-gray-200 sm:pl-6">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-gray-800 leading-tight">Admin Executive</p>
            <p className="text-[10px] tracking-wide text-gray-400 font-medium">ENTERPRISE TIER</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-gray-300 overflow-hidden" />
        </div>
      </div>
    </header>
  );
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}