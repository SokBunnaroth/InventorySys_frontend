import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FolderPlus,
  ArrowRightLeft,
  PlusSquare,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";

function StockRing({ percent, label, sublabel, color }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24 sm:w-28 sm:h-28">
        <svg
          className="w-24 h-24 sm:w-28 sm:h-28 -rotate-90"
          viewBox="0 0 100 100"
        >
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke="#e5e7eb"
            strokeWidth="7"
            fill="none"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke={color}
            strokeWidth="7"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg sm:text-xl font-bold" style={{ color }}>
            {percent}%
          </span>
          <span className="text-[10px] tracking-wide text-gray-400 font-medium">
            {sublabel}
          </span>
        </div>
      </div>
      <span className="mt-2 text-xs font-semibold tracking-wide text-gray-600 text-center">
        {label}
      </span>
    </div>
  );
}

function StatCard({ label, value, note, trend, extra }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-5 w-full">
      <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
        {label}
      </p>
      <div className="flex items-center gap-2 mt-2 flex-wrap">
        <span className="text-xl sm:text-2xl font-bold text-gray-900">
          {value}
        </span>
        {trend && (
          <span className="flex items-center text-emerald-500 text-xs font-semibold">
            <ArrowUpRight size={14} />
            {trend}
          </span>
        )}
      </div>
      {note && <p className="text-xs text-gray-400 mt-1">{note}</p>}
      {extra}
    </div>
  );
}

function AuditFeed() {
  const items = [
    {
      dot: "bg-blue-800",
      bold: "Admin-04",
      text: "approved PO #8921",
      meta: "14:28:44 · $12,400.00",
    },
    {
      dot: "bg-emerald-500",
      bold: "WH-Manager",
      text: "checked in 450 units",
      meta: "14:15:02 · SKU-77291-B",
    },
    {
      dot: "bg-red-500",
      bold: "System",
      text: "flagged inventory shortage",
      meta: "13:58:31 · Sector D-12",
    },
    {
      dot: "bg-gray-300",
      bold: "Logistics",
      text: "initiated outbound shipment",
      meta: "13:42:18 · Order #PX-122",
    },
  ];
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5 w-full">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">
        Live System Audit Feed
      </h3>
      <div className="space-y-4">
        {items.map((item, i) => (
          <div key={i} className="flex items-start gap-3">
            <span
              className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${item.dot}`}
            />
            <div>
              <p className="text-sm text-gray-700">
                <span className="font-semibold">{item.bold}</span> {item.text}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{item.meta}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CriticalStockTable({ rows }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 flex-1 min-w-0">
      <div className="flex items-center justify-between flex-wrap gap-2 px-5 py-4 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-800">
          Critical Stock Shortage
        </h3>
        <span className="text-[11px] font-semibold bg-red-100 text-red-600 px-2.5 py-1 rounded-full whitespace-nowrap">
          {rows.length} ITEMS ACTION REQUIRED
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[560px]">
          <thead>
            <tr className="text-[11px] text-gray-400 uppercase tracking-wide">
              <th className="text-left font-semibold px-5 py-2">
                SKU / Product
              </th>
              <th className="text-left font-semibold px-5 py-2">Location</th>
              <th className="text-left font-semibold px-5 py-2">On Hand</th>
              <th className="text-left font-semibold px-5 py-2">
                Min Threshold
              </th>
              <th className="text-left font-semibold px-5 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className="text-center py-6 text-gray-400 text-xs"
                >
                  No critical stock shortages found.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.sku} className="border-t border-gray-100">
                  <td className="px-5 py-3 text-gray-700">
                    <span className="font-semibold">{row.sku}</span> /{" "}
                    {row.name}
                  </td>
                  <td className="px-5 py-3 text-gray-500">{row.location}</td>
                  <td className={`px-5 py-3 font-semibold ${row.onHandColor}`}>
                    {row.onHand}
                  </td>
                  <td className="px-5 py-3 text-gray-500">{row.min}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`text-[11px] font-semibold px-2 py-1 rounded ${row.statusColor}`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function QuickOperations() {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5 w-full lg:w-72 shrink-0">
      <h3 className="text-sm font-semibold text-gray-800 mb-4">
        Quick Operations
      </h3>
      <div className="space-y-3">
        <button
          onClick={() => navigate("/purchasing?action=create-po")}
          className="w-full flex items-center justify-between bg-blue-900 text-white text-sm font-semibold px-4 py-3 rounded-md hover:bg-blue-800 transition-colors"
        >
          <span className="flex items-center gap-2">
            <FolderPlus size={16} />
            Create PO
          </span>
          <ChevronRight size={16} />
        </button>
        <button
          onClick={() => navigate("/stock-control?tab=in")}
          className="w-full flex items-center justify-between border border-blue-900 text-blue-900 text-sm font-semibold px-4 py-3 rounded-md hover:bg-blue-50 transition-colors"
        >
          <span className="flex items-center gap-2">
            <ArrowRightLeft size={16} />
            Stock In
          </span>
          <ChevronRight size={16} />
        </button>
        <button
          onClick={() => navigate("/products?action=add-product")}
          className="w-full flex items-center justify-between border border-gray-300 text-gray-700 text-sm font-semibold px-4 py-3 rounded-md hover:bg-gray-50 transition-colors"
        >
          <span className="flex items-center gap-2">
            <PlusSquare size={16} />
            New Product
          </span>
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="mt-5 bg-blue-50 rounded-md p-4">
        <p className="text-[11px] font-semibold tracking-wide text-blue-900">
          SYSTEM INTEGRITY
        </p>
        <p className="flex items-center gap-2 text-sm text-gray-600 mt-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          All nodes operational
        </p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [metrics, setMetrics] = useState({
    totalProducts: 0,
    totalValuation: 0,
    totalQuantity: 0,
    outOfStock: 0,
    lowStock: 0,
    inStock: 0,
    supplierPerformance: 100, // បន្ថែមតម្លៃដើម
  });
  const [criticalItems, setCriticalItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost/dashboard.php") // ពិនិត្យ URL ឱ្យចំ API របស់អ្នក
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setMetrics(data.metrics);
          setCriticalItems(data.criticalItems);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch dashboard data:", err);
        setLoading(false);
      });
  }, []);

  return (
    <>
      <div>
        <h2 className="text-xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-sm text-gray-500">
          Real-time enterprise inventory and logistics monitoring
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          label="Stock Valuation"
          value={`$${metrics.totalValuation.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          trend="4.2%"
          note="Calculated: Quantity * Selling Price"
        />
        <StatCard
          label="Active Inventory"
          value={metrics.totalQuantity.toLocaleString()}
          note={`Total products tracked: ${metrics.totalProducts}`}
        />
        <StatCard
          label="Supplier Performance"
          value={`${metrics.supplierPerformance}%`}
          extra={
            <div className="mt-3">
              <div className="flex justify-end mb-1">
                <span className="text-[10px] font-semibold text-emerald-500">
                  ON-TIME
                </span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${metrics.supplierPerformance}%` }}
                />
              </div>
            </div>
          }
        />
        <StatCard
          label="System Users"
          value="124"
          note="Active concurrent sessions"
          extra={
            <div className="flex -space-x-2 mt-3">
              <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white" />
              <div className="w-6 h-6 rounded-full bg-gray-300 border-2 border-white" />
              <div className="w-6 h-6 rounded-full bg-gray-500 border-2 border-white" />
            </div>
          }
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-lg border border-gray-200 p-6 min-w-0">
          <h3 className="text-sm font-semibold text-gray-800 mb-6">
            Stock Level Monitoring
          </h3>
          <div className="flex flex-wrap justify-around gap-6">
            <StockRing
              percent={
                metrics.totalProducts
                  ? Math.round((metrics.inStock / metrics.totalProducts) * 100)
                  : 0
              }
              label="IN STOCK"
              sublabel="OPTIMAL"
              color="#059669"
            />
            <StockRing
              percent={
                metrics.totalProducts
                  ? Math.round((metrics.lowStock / metrics.totalProducts) * 100)
                  : 0
              }
              label="LOW STOCK"
              sublabel="WARNING"
              color="#d97706"
            />
            <StockRing
              percent={
                metrics.totalProducts
                  ? Math.round(
                      (metrics.outOfStock / metrics.totalProducts) * 100,
                    )
                  : 0
              }
              label="OUT OF STOCK"
              sublabel="CRITICAL"
              color="#dc2626"
            />
          </div>
        </div>
        <AuditFeed />
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <CriticalStockTable rows={criticalItems} />
        <QuickOperations />
      </div>
    </>
  );
}
