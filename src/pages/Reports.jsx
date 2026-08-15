import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Download,
  Calendar,
  AlertTriangle,
  TrendingUp,
  ArrowDownCircle,
  ArrowUpCircle,
  User,
} from "lucide-react";
import {
  PageHeader,
  Card,
  Badge,
  Button,
  TabGroup,
  DataTable,
} from "../components/ui";

/* ---------- Module tabs, mapped to the 4 required report functions ---------- */
function ReportTabs({ active, onChange }) {
  const tabs = [
    { key: "summary", label: "Inventory Summary" },
    { key: "movement", label: "Stock Movement History" },
    { key: "valuation", label: "Inventory Valuation" },
    { key: "alerts", label: "Alerts & Notifications" },
  ];
  return <TabGroup tabs={tabs} active={active} onChange={onChange} />;
}

/* ============================================================
   TAB 1 — Inventory Summary
   Covers: getAllInventory, viewStockLevel, getStockStatus, searchInventory
   ============================================================ */
function InventorySummaryTab() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // ទាញយកទិន្នន័យពី Backend API (ឧទាហរណ៍: inventory_api.php)
  useEffect(() => {
    fetch("http://localhost/inventory.php") // ផ្លាស់ប្តូរ Link តាមទីតាំង API របស់អ្នក
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setInventory(data.items); // ទិន្នន័យដែលបានពី Database
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching inventory:", err);
        setLoading(false);
      });
  }, []);

  const stockTone = (item) =>
    Number(item.stock) === 0
      ? "danger"
      : Number(item.stock) <= Number(item.lowLimit)
        ? "warning"
        : "success";

  const stockLabel = (item) =>
    Number(item.stock) === 0
      ? "OUT OF STOCK"
      : Number(item.stock) <= Number(item.lowLimit)
        ? "LOW STOCK"
        : "IN STOCK";

  const filtered = inventory.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.sku.toLowerCase().includes(search.toLowerCase()),
  );

  const totalUnits = inventory.reduce(
    (sum, i) => sum + Number(i.stock || 0),
    0,
  );
  const lowStockCount = inventory.filter(
    (i) => Number(i.stock) > 0 && Number(i.stock) <= Number(i.lowLimit),
  ).length;
  const outOfStockCount = inventory.filter((i) => Number(i.stock) === 0).length;

  const columns = [
    {
      key: "sku",
      label: "SKU",
      render: (i) => (
        <span className="text-blue-900 font-semibold">{i.sku}</span>
      ),
    },
    { key: "name", label: "Product Name" },
    { key: "category", label: "Category" },
    { key: "warehouse", label: "Warehouse" },
    {
      key: "stock",
      label: "Stock Level",
      render: (i) => (
        <span className="font-semibold text-gray-800">{i.stock} units</span>
      ),
    },
    {
      key: "status",
      label: "Stock Status",
      render: (i) => <Badge tone={stockTone(i)}>{stockLabel(i)}</Badge>,
    },
  ];

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-500">
        Loading inventory data...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card>
          <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
            Total Stock Units
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {totalUnits.toLocaleString()}
          </p>
        </Card>
        <Card>
          <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
            Low Stock Items
          </p>
          <p className="text-2xl font-bold text-amber-600 mt-2">
            {lowStockCount}
          </p>
        </Card>
        <Card>
          <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
            Out of Stock Items
          </p>
          <p className="text-2xl font-bold text-red-500 mt-2">
            {outOfStockCount}
          </p>
        </Card>
      </div>

      <Card>
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search inventory by SKU or product name..."
            className="w-full border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5"
          />
        </div>
      </Card>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey="sku"
        emptyText="No inventory items match your search."
        footer={
          <p className="text-xs text-gray-500">
            Showing {filtered.length} of {inventory.length} items
          </p>
        }
      />
    </div>
  );
}

/* ============================================================
   TAB 2 — Stock Movement History
   Covers: getStockIn, getStockOut, getUserActivityLogs
   ============================================================ */
export function MovementHistoryTab({ subTab, setSubTab, onExport }) {
  const [search, setSearch] = useState("");
  const [movements, setMovements] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("http://localhost/get_movement.php").then((res) => res.json()),
      fetch("http://localhost/activity_log.php").then((res) => res.json()),
    ])
      .then(([moveData, activityData]) => {
        if (moveData.success) setMovements(moveData.movements);
        if (activityData.success) setActivityLogs(activityData.activityLogs);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching data:", err);
        setLoading(false);
      });
  }, []);

  const movementColumns = [
    { key: "time", label: "Timestamp" },
    {
      key: "product",
      label: "Product",
      render: (m) => (
        <div>
          <span className="font-semibold text-gray-800">{m.product}</span>
          <br />
          <span className="text-xs text-gray-400">{m.sku}</span>
        </div>
      ),
    },
    {
      key: "type",
      label: "Type",
      render: (m) => (
        <Badge tone={m.type === "STOCK TRANSFER" ? "info" : "success"}>
          {m.type}
        </Badge>
      ),
    },
    {
      key: "qty",
      label: "Quantity",
      render: (m) => (
        <span
          className={`font-semibold ${m.qty && m.qty.startsWith("+") ? "text-emerald-600" : "text-red-500"}`}
        >
          {m.qty}
        </span>
      ),
    },
    { key: "actor", label: "User" },
  ];

  const activityColumns = [
    { key: "time", label: "Timestamp" },
    {
      key: "user",
      label: "User",
      render: (l) => (
        <span className="flex items-center gap-2">
          <User size={13} className="text-gray-400" />
          {l.user}
        </span>
      ),
    },
    {
      key: "action",
      label: "Action",
      render: (l) => (
        <Badge
          tone={
            l.action === "DELETE"
              ? "danger"
              : l.action === "CREATE"
                ? "success"
                : "info"
          }
        >
          {l.action}
        </Badge>
      ),
    },
    { key: "entity", label: "Entity" },
    {
      key: "status",
      label: "Status",
      render: (l) => (
        <Badge tone={l.status === "SUCCESS" ? "success" : "danger"}>
          {l.status}
        </Badge>
      ),
    },
  ];

  const filteredMovements = movements.filter(
    (m) =>
      (m.product && m.product.toLowerCase().includes(search.toLowerCase())) ||
      (m.sku && m.sku.toLowerCase().includes(search.toLowerCase())),
  );

  const filteredActivity = activityLogs.filter(
    (l) =>
      (l.user && l.user.toLowerCase().includes(search.toLowerCase())) ||
      (l.entity && l.entity.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSubTab("movement")}
            className={`px-4 py-2 rounded-md text-sm font-semibold ${subTab === "movement" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}
          >
            Stock In / Out
          </button>
          <button
            onClick={() => setSubTab("activity")}
            className={`px-4 py-2 rounded-md text-sm font-semibold ${subTab === "activity" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}
          >
            User Activity Logs
          </button>
        </div>
        <Button variant="secondary" icon={Download} onClick={onExport}>
          Export CSV
        </Button>
      </div>

      <Card>
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              subTab === "movement"
                ? "Search by product or SKU..."
                : "Search by user or entity..."
            }
            className="w-full border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5"
          />
        </div>
      </Card>

      {subTab === "movement" ? (
        loading ? (
          <div className="text-center py-6 text-gray-500">
            Loading movements...
          </div>
        ) : (
          <DataTable
            columns={movementColumns}
            rows={filteredMovements}
            rowKey="time"
            emptyText="No stock movements found."
          />
        )
      ) : loading ? (
        <div className="text-center py-6 text-gray-500">Loading logs...</div>
      ) : (
        <DataTable
          columns={activityColumns}
          rows={filteredActivity}
          rowKey="time"
          emptyText="No activity logs found."
        />
      )}
    </div>
  );
}
/* ============================================================
   TAB 3 — Inventory Valuation
   Covers: calculateTotalStock, getUnitPricing
   ============================================================ */
function ValuationTab() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost/get_valuation.php")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setItems(data.items);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching valuation:", err);
        setLoading(false);
      });
  }, []);

  const totalCostValue = items.reduce((sum, i) => sum + i.cost * i.qty, 0);
  const totalRetailValue = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  const columns = [
    {
      key: "sku",
      label: "SKU",
      render: (i) => (
        <span className="text-blue-900 font-semibold">{i.sku}</span>
      ),
    },
    { key: "name", label: "Product Name" },
    { key: "cost", label: "Unit Cost", render: (i) => `$${i.cost.toFixed(2)}` },
    {
      key: "price",
      label: "Unit Price",
      render: (i) => `$${i.price.toFixed(2)}`,
    },
    { key: "qty", label: "Quantity" },
    {
      key: "totalValue",
      label: "Total Value (Cost)",
      render: (i) => (
        <span className="font-semibold text-gray-800">
                    $          {" "}
          {(i.cost * i.qty).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
                 {" "}
        </span>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="text-center py-6 text-gray-500">
        Loading valuation data...
      </div>
    );
  }

  return (
    <div className="space-y-6">
           {" "}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
               {" "}
        <Card>
                   {" "}
          <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                        Total Stock Value (Cost Basis)          {" "}
          </p>
                   {" "}
          <p className="text-2xl font-bold text-gray-900 mt-2">
                        $            {" "}
            {totalCostValue.toLocaleString(undefined, {
              minimumFractionDigits: 2,
            })}
                     {" "}
          </p>
                 {" "}
        </Card>
               {" "}
        <Card>
                   {" "}
          <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                        Total Stock Value (Retail Basis)          {" "}
          </p>
                   {" "}
          <p className="text-2xl font-bold text-emerald-600 mt-2">
                        $            {" "}
            {totalRetailValue.toLocaleString(undefined, {
              minimumFractionDigits: 2,
            })}
                     {" "}
          </p>
                 {" "}
        </Card>
             {" "}
      </div>
           {" "}
      <DataTable
        columns={columns}
        rows={items}
        rowKey="sku"
        emptyText="No valuation items found."
      />
         {" "}
    </div>
  );
}
/* ============================================================
   TAB 4 — Alerts & Notifications
   Covers: sendLowStockAlerts, sendOverstockAlerts
   ============================================================ */
function AlertsTab() {
  const [lowStockAlerts, setLowStockAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  // ទាញយកទិន្នន័យ Low Stock Alerts ពី API
  useEffect(() => {
    fetch("http://localhost/get_stock_alert.php")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setLowStockAlerts(data.lowStockAlerts);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching low stock alerts:", err);
        setLoading(false);
      });
  }, []);

  // សម្រាប់ Overstock Alerts អ្នកអាចរក្សាទុកដដែល ឬបង្កើត API បន្ថែមតាមរចនាប័ទ្មដូចគ្នា
  const overstockAlerts = [
    {
      item: "Backlit Mechanical Unit",
      sku: "ERP-KB-112",
      current: 890,
      forecast30d: 300,
    },
    {
      item: "High-Density Storage Module",
      sku: "ERP-LX-901",
      current: 1240,
      forecast30d: 600,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Card>
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-red-100 flex items-center justify-center shrink-0">
              <AlertTriangle className="text-red-500" size={20} />
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                Low Stock Alerts
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {lowStockAlerts.length}
              </p>
            </div>
          </div>
          <Button variant="secondary" className="w-full mt-4">
            Notify Admin
          </Button>
        </Card>
        <Card>
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
              <TrendingUp className="text-amber-500" size={20} />
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                Overstock Alerts
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {overstockAlerts.length}
              </p>
            </div>
          </div>
          <Button variant="secondary" className="w-full mt-4">
            Notify Admin
          </Button>
        </Card>
      </div>

      <Card noPadding>
        <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-200">
          <ArrowDownCircle size={16} className="text-red-500" />
          <h4 className="text-sm font-semibold text-gray-800">
            Low Stock Items
          </h4>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="text-center py-6 text-gray-500">
              Loading low stock alerts...
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[11px] text-gray-400 uppercase tracking-wide border-b border-gray-200">
                  <th className="text-left font-semibold px-5 py-3">
                    Item / SKU
                  </th>
                  <th className="text-left font-semibold px-5 py-3">
                    Current Stock
                  </th>
                  <th className="text-left font-semibold px-5 py-3">
                    Threshold
                  </th>
                </tr>
              </thead>
              <tbody>
                {lowStockAlerts.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="text-center py-4 text-gray-500">
                      No low stock items found.
                    </td>
                  </tr>
                ) : (
                  lowStockAlerts.map((a) => (
                    <tr
                      key={a.sku}
                      className="border-b border-gray-100 last:border-0"
                    >
                      <td className="px-5 py-3">
                        <span className="font-semibold text-gray-800">
                          {a.item}
                        </span>
                        <br />
                        <span className="text-xs text-gray-400">{a.sku}</span>
                      </td>
                      <td className="px-5 py-3">
                        <Badge tone={a.current === 0 ? "danger" : "warning"}>
                          {a.current} units
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-gray-500">
                        {a.threshold} units
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Overstock Items Card (រក្សាទុកដដែល ឬអាចបង្កើត API បន្ថែម) */}
      <Card noPadding>
        <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-200">
          <ArrowUpCircle size={16} className="text-amber-500" />
          <h4 className="text-sm font-semibold text-gray-800">
            Overstock Items
          </h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[11px] text-gray-400 uppercase tracking-wide border-b border-gray-200">
                <th className="text-left font-semibold px-5 py-3">
                  Item / SKU
                </th>
                <th className="text-left font-semibold px-5 py-3">
                  Current Stock
                </th>
                <th className="text-left font-semibold px-5 py-3">
                  30-Day Forecast
                </th>
              </tr>
            </thead>
            <tbody>
              {overstockAlerts.map((a) => (
                <tr
                  key={a.sku}
                  className="border-b border-gray-100 last:border-0"
                >
                  <td className="px-5 py-3">
                    <span className="font-semibold text-gray-800">
                      {a.item}
                    </span>
                    <br />
                    <span className="text-xs text-gray-400">{a.sku}</span>
                  </td>
                  <td className="px-5 py-3">
                    <Badge tone="warning">{a.current} units</Badge>
                  </td>
                  <td className="px-5 py-3 text-gray-500">
                    {a.forecast30d} units
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function Reports() {
  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const initialTab =
    requestedTab === "audit" ? "movement" : requestedTab || "summary";
  const [activeTab, setActiveTab] = useState(initialTab);

  const [movementSubTab, setMovementSubTab] = useState("movement");

  const handleExportCSV = () => {
    let endpoint = "";

    switch (activeTab) {
      case "valuation":
        endpoint = "http://localhost/export_valuation.php";
        break;
      case "alerts":
        endpoint = "http://localhost/export_stock_alert.php";
        break;
      case "movement":
        if (movementSubTab === "movement") {
          endpoint = "http://localhost/export_movement.php";
        } else if (movementSubTab === "activity") {
          endpoint = "http://localhost/export_activity_log.php";
        }
        break;
      case "summary":
      default:
        endpoint = "http://localhost/export_summary.php";
        break;
    }

    if (endpoint) {
      window.open(endpoint, "_blank");
    }
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <PageHeader
          title="Reports & Analysis"
          subtitle="Inventory summary, movement history, valuation, and alerts."
        />
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-600">
            <Calendar size={15} className="text-gray-400" />
            Oct 01 - Oct 31, 2023
          </div>
          <Button icon={Download} onClick={handleExportCSV}>
            Export CSV
          </Button>
        </div>
      </div>

      <ReportTabs active={activeTab} onChange={setActiveTab} />

      {activeTab === "summary" && <InventorySummaryTab />}

      {activeTab === "movement" && (
        <MovementHistoryTab
          subTab={movementSubTab}
          setSubTab={setMovementSubTab}
          onExport={handleExportCSV}
        />
      )}

      {activeTab === "valuation" && <ValuationTab />}
      {activeTab === "alerts" && <AlertsTab />}
    </>
  );
}
