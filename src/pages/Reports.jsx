import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Calendar, Download, Search, AlertTriangle, TrendingUp } from "lucide-react";

/* ---------- Header + Stat Cards ---------- */
function ReportHeader() {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Reporting</h2>
        <p className="text-sm text-gray-500">Analytics, valuation, and audit reporting across the system.</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-600">
          <Calendar size={15} className="text-gray-400" />Oct 01, 2023 - Oct 31, 2023
        </div>
        <button className="flex items-center gap-2 bg-blue-900 text-white text-sm font-semibold px-4 py-2 rounded-md hover:bg-blue-800">
          <Download size={15} />Export
        </button>
      </div>
    </div>
  );
}

function ReportStatCards() {
  const cards = [
    { label: "Total Stock In", value: "12,482" },
    { label: "Total Stock Out", value: "8,921" },
    { label: "Low Stock", value: "217" },
    { label: "Overstock", value: "1,290" },
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {cards.map((c) => (
        <div key={c.label} className="bg-white rounded-lg border border-gray-200 p-4 sm:p-5">
          <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">{c.label}</p>
          <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-2">{c.value} <span className="text-sm font-medium text-gray-400">units</span></p>
        </div>
      ))}
    </div>
  );
}

function ReportTabs({ active, onChange }) {
  const TABS = [
    { key: "summary", label: "Inventory Summary" },
    { key: "movement", label: "Movement History" },
    { key: "valuation", label: "Valuation Breakdown" },
    { key: "alerts", label: "System Alerts" },
    { key: "audit", label: "Audit Log" },
  ];
  return (
    <div className="flex items-center gap-2 flex-wrap border-b border-gray-200 pb-1">
      {TABS.map((tab) => (
        <button key={tab.key} onClick={() => onChange(tab.key)}
          className={`px-4 py-2 text-sm font-semibold rounded-t-md transition-colors ${active === tab.key ? "text-blue-900 border-b-2 border-blue-900" : "text-gray-500 hover:text-gray-700"}`}>
          {tab.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- Tab 1: Inventory Summary ---------- */
function InventorySummaryTab() {
  const rows = [
    { sku: "ERP-LX-901", name: "High-Density Storage Module", cost: "$450.00", price: "$680.00", margin: "33.8%", qty: 1240, total: "$843,200.00" },
    { sku: "ERP-SM-202", name: "Optic Fiber Bundle (20m)", cost: "$85.00", price: "$125.00", margin: "32.0%", qty: 45, total: "$5,625.00" },
    { sku: "ERP-PC-445", name: "Industrial Micro-Controller", cost: "$1,200.00", price: "$1,850.00", margin: "35.1%", qty: 0, total: "$0.00" },
    { sku: "ERP-KB-112", name: "Backlit Mechanical Unit", cost: "$45.00", price: "$89.00", margin: "49.4%", qty: 890, total: "$79,210.00" },
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Total Stock Units</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">6,212 Units</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Gross Asset Value</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">$2,442,150.00</p>
        </div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200">
          <h3 className="text-sm font-semibold text-gray-800">Unit Pricing &amp; Margin Analysis</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead>
              <tr className="text-[11px] text-gray-400 uppercase tracking-wide border-b border-gray-200">
                <th className="text-left font-semibold px-5 py-3">SKU</th>
                <th className="text-left font-semibold px-5 py-3">Product Name</th>
                <th className="text-left font-semibold px-5 py-3">Unit Cost</th>
                <th className="text-left font-semibold px-5 py-3">Selling Price</th>
                <th className="text-left font-semibold px-5 py-3">Margin (%)</th>
                <th className="text-left font-semibold px-5 py-3">Total Qty</th>
                <th className="text-left font-semibold px-5 py-3">Total Value</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.sku} className="border-b border-gray-100 last:border-0">
                  <td className="px-5 py-3 text-blue-900 font-semibold whitespace-nowrap">{r.sku}</td>
                  <td className="px-5 py-3 text-gray-700 whitespace-nowrap">{r.name}</td>
                  <td className="px-5 py-3 text-gray-500">{r.cost}</td>
                  <td className="px-5 py-3 text-gray-500">{r.price}</td>
                  <td className="px-5 py-3 text-emerald-600 font-semibold">{r.margin}</td>
                  <td className="px-5 py-3 text-gray-500">{r.qty}</td>
                  <td className="px-5 py-3 text-gray-700 font-semibold">{r.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------- Tab 2: Movement History ---------- */
function MovementHistoryTab() {
  const rows = [
    { time: "Oct 24, 2023 14:32:10", product: "Industrial Router X10", sku: "SKU-4921-NET", type: "STOCK IN", qty: "+150", dest: "Cisco Systems Inc. · Warehouse A-4", actor: "Alex Rivers · AR" },
    { time: "Oct 24, 2023 11:15:45", product: "Fiber Optic Coil 500m", sku: "SKU-8821-CBL", type: "STOCK OUT", qty: "-45", dest: "Project: Tech Hub NY · Logistics Dock 2", actor: "Sarah Chen · SC" },
    { time: "Oct 23, 2023 16:50:22", product: "Server Rack Mounts", sku: "SKU-2291-CC", type: "ADJUSTMENT", qty: "-2", dest: "Cycle Count Loss · Warehouse-12", actor: "Priya Sharma · Audit Team" },
    { time: "Oct 23, 2023 10:10:05", product: "Zone Unit 2", sku: "SKU-1102-ZE", type: "RETURN", qty: "+12", dest: "Customer Datalog Hub · MA Processing", actor: "Alex Rivers · AR" },
  ];
  const typeStyles = {
    "STOCK IN": "bg-emerald-100 text-emerald-600",
    "STOCK OUT": "bg-red-100 text-red-600",
    ADJUSTMENT: "bg-amber-100 text-amber-600",
    RETURN: "bg-blue-100 text-blue-600",
  };
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search Transaction / SKU..." className="w-full border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5" />
          </div>
          <select className="border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
            <option>All Types</option><option>Stock In</option><option>Stock Out</option><option>Adjustment</option><option>Return</option>
          </select>
          <select className="border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
            <option>All Users</option><option>Alex Rivers</option><option>Sarah Chen</option>
          </select>
        </div>
        <div className="flex justify-end gap-3 mt-4">
          <button className="px-4 py-2 rounded-md border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-50">Apply Filters</button>
          <button className="px-4 py-2 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800">Export CSV</button>
        </div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h3 className="text-sm font-semibold text-gray-800">Detailed Movement Log</h3>
          <span className="text-xs text-gray-400">Showing 1-15 of 2,482 entries</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[820px]">
            <thead>
              <tr className="text-[11px] text-gray-400 uppercase tracking-wide border-b border-gray-200">
                <th className="text-left font-semibold px-5 py-3">Timestamp</th>
                <th className="text-left font-semibold px-5 py-3">Product Info</th>
                <th className="text-left font-semibold px-5 py-3">Type</th>
                <th className="text-left font-semibold px-5 py-3">Quantity</th>
                <th className="text-left font-semibold px-5 py-3">Source / Dest</th>
                <th className="text-left font-semibold px-5 py-3">User / Actor</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-gray-100 last:border-0">
                  <td className="px-5 py-3 text-gray-500 whitespace-nowrap">{r.time}</td>
                  <td className="px-5 py-3 text-gray-700 whitespace-nowrap">
                    <span className="font-semibold">{r.product}</span><br /><span className="text-xs text-gray-400">{r.sku}</span>
                  </td>
                  <td className="px-5 py-3"><span className={`text-[11px] font-semibold px-2 py-1 rounded ${typeStyles[r.type]}`}>{r.type}</span></td>
                  <td className={`px-5 py-3 font-semibold ${r.qty.startsWith("+") ? "text-emerald-600" : "text-red-500"}`}>{r.qty}</td>
                  <td className="px-5 py-3 text-gray-500 whitespace-nowrap">{r.dest}</td>
                  <td className="px-5 py-3 text-gray-500 whitespace-nowrap">{r.actor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------- Tab 3: Valuation Breakdown ---------- */
function ValuationBreakdownTab() {
  const rows = [
    { sku: "ERP-LX-901", name: "High-Density Storage Module", category: "Hardware", inStock: 1240, reserved: 150, warehouse: "Main-A", status: "IN STOCK" },
    { sku: "ERP-SM-202", name: "Optic Fiber Bundle (20m)", category: "Connectivity", inStock: 45, reserved: 30, warehouse: "East-Hub", status: "LOW STOCK" },
    { sku: "ERP-PC-445", name: "Industrial Micro-Controller", category: "Electronics", inStock: 0, reserved: 12, warehouse: "West-V2", status: "OUT OF STOCK" },
    { sku: "ERP-KB-112", name: "Backlit Mechanical Unit", category: "Peripherals", inStock: 890, reserved: 45, warehouse: "Main-A", status: "IN STOCK" },
  ];
  const statusStyles = {
    "IN STOCK": "bg-emerald-100 text-emerald-600",
    "LOW STOCK": "bg-amber-100 text-amber-600",
    "OUT OF STOCK": "bg-red-100 text-red-600",
  };
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search by SKU, Product Name or Warehouse..." className="w-full border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5" />
          </div>
          <select className="border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600"><option>All Categories</option></select>
          <select className="border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600"><option>All Statuses</option></select>
        </div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[760px]">
            <thead>
              <tr className="text-[11px] text-gray-400 uppercase tracking-wide border-b border-gray-200">
                <th className="text-left font-semibold px-5 py-3">SKU</th>
                <th className="text-left font-semibold px-5 py-3">Product Name</th>
                <th className="text-left font-semibold px-5 py-3">Category</th>
                <th className="text-left font-semibold px-5 py-3">In-Stock</th>
                <th className="text-left font-semibold px-5 py-3">Reserved</th>
                <th className="text-left font-semibold px-5 py-3">Warehouse</th>
                <th className="text-left font-semibold px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.sku} className="border-b border-gray-100 last:border-0">
                  <td className="px-5 py-3 text-blue-900 font-semibold whitespace-nowrap">{r.sku}</td>
                  <td className="px-5 py-3 text-gray-700 whitespace-nowrap">{r.name}</td>
                  <td className="px-5 py-3 text-gray-500">{r.category}</td>
                  <td className="px-5 py-3 text-gray-700 font-semibold">{r.inStock}</td>
                  <td className="px-5 py-3 text-gray-500">{r.reserved}</td>
                  <td className="px-5 py-3 text-gray-500">{r.warehouse}</td>
                  <td className="px-5 py-3"><span className={`text-[11px] font-semibold px-2 py-1 rounded ${statusStyles[r.status]}`}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------- Tab 4: System Alerts ---------- */
function SystemAlertsTab() {
  const alerts = [
    { item: "Snapdragon 8 Gen 3", sku: "PRO-CH-9921", type: "LOW STOCK", threshold: "150 units", current: 42 },
    { item: 'OLED Matrix 32"', sku: "DISP-OL-4412", type: "OVERSTOCK", threshold: "Forecast (30d): 200", current: 840 },
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-white rounded-lg border border-gray-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-red-100 flex items-center justify-center shrink-0"><AlertTriangle className="text-red-500" size={20} /></div>
          <div><p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Low Stock</p><p className="text-2xl font-bold text-gray-900">164</p></div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-amber-100 flex items-center justify-center shrink-0"><TrendingUp className="text-amber-500" size={20} /></div>
          <div><p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Overstock</p><p className="text-2xl font-bold text-gray-900">1,290</p></div>
        </div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead>
              <tr className="text-[11px] text-gray-400 uppercase tracking-wide border-b border-gray-200">
                <th className="text-left font-semibold px-5 py-3">Item / SKU</th>
                <th className="text-left font-semibold px-5 py-3">Alert Type</th>
                <th className="text-left font-semibold px-5 py-3">Threshold Logic</th>
                <th className="text-left font-semibold px-5 py-3">Current Level</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((a, i) => (
                <tr key={i} className="border-b border-gray-100 last:border-0">
                  <td className="px-5 py-3"><span className="font-semibold text-gray-800">{a.item}</span><br /><span className="text-xs text-gray-400">SKU: {a.sku}</span></td>
                  <td className="px-5 py-3"><span className={`text-[11px] font-semibold px-2 py-1 rounded ${a.type === "LOW STOCK" ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600"}`}>{a.type}</span></td>
                  <td className="px-5 py-3 text-gray-500">{a.threshold}</td>
                  <td className="px-5 py-3 font-semibold text-gray-800">{a.current}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------- Tab 5: Audit Log ---------- */
function AuditLogTab() {
  const logs = [
    { time: "Oct 27, 14:32:01", user: "Alex Rivera", initials: "AR", action: "UPDATE", entity: "SKU-99021-WH", status: "SUCCESS" },
    { time: "Oct 27, 14:28:45", user: "Sarah Chen", initials: "SC", action: "DELETE", entity: "USR-ID-4509", status: "SUCCESS" },
    { time: "Oct 27, 14:15:10", user: "Marcus Wright", initials: "MW", action: "LOGIN", entity: "SYS-LOGIN", status: "FAILURE" },
  ];
  const actionStyles = {
    CREATE: "bg-emerald-100 text-emerald-600",
    UPDATE: "bg-blue-100 text-blue-600",
    DELETE: "bg-red-100 text-red-600",
    LOGIN: "bg-gray-100 text-gray-600",
  };
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[600px]">
          <thead>
            <tr className="text-[11px] text-gray-400 uppercase tracking-wide border-b border-gray-200">
              <th className="text-left font-semibold px-5 py-3">Timestamp</th>
              <th className="text-left font-semibold px-5 py-3">User</th>
              <th className="text-left font-semibold px-5 py-3">Action</th>
              <th className="text-left font-semibold px-5 py-3">Entity</th>
              <th className="text-left font-semibold px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l, i) => (
              <tr key={i} className="border-b border-gray-100 last:border-0">
                <td className="px-5 py-3 text-gray-500 whitespace-nowrap">{l.time}</td>
                <td className="px-5 py-3 whitespace-nowrap">{l.user}</td>
                <td className="px-5 py-3"><span className={`text-[11px] font-semibold px-2 py-1 rounded ${actionStyles[l.action]}`}>{l.action}</span></td>
                <td className="px-5 py-3 text-gray-500 whitespace-nowrap">{l.entity}</td>
                <td className="px-5 py-3"><span className={`text-[11px] font-semibold ${l.status === "SUCCESS" ? "text-emerald-500" : "text-red-500"}`}>{l.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- Main Page ---------- */
export default function Reports() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "summary";
  const [activeTab, setActiveTab] = useState(initialTab);

  return (
    <>
      <ReportHeader />
      <ReportStatCards />
      <ReportTabs active={activeTab} onChange={setActiveTab} />
      {activeTab === "summary" && <InventorySummaryTab />}
      {activeTab === "movement" && <MovementHistoryTab />}
      {activeTab === "valuation" && <ValuationBreakdownTab />}
      {activeTab === "alerts" && <SystemAlertsTab />}
      {activeTab === "audit" && <AuditLogTab />}
    </>
  );
}