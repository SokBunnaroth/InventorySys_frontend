import React, { useState, useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Plus, ScanBarcode, ImageUp, Calendar, Minus, X, Package, Search, Pencil, Trash2 } from "lucide-react";
import { PageHeader, Card, Badge, Button, TabGroup, DataTable, Modal, FormField, ResultModal, inputClass } from "../components/ui";

function getCurrentDateTimeLocal() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

function toLocalDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return getCurrentDateTimeLocal();
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

function formatReadableDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const initialStockIn = [
  { id: 1, sku: "SKU-29301-X", type: "Import", supplier: "Global Logistics", unit: "Piece", qty: 25, date: "Oct 24, 2023 14:29", status: "SUCCESS" },
  { id: 2, sku: "BTL-4402-Z", type: "Import", supplier: "Apex Mfg.", unit: "Box", qty: 100, date: "Oct 24, 2023 11:05", status: "SUCCESS" },
  { id: 3, sku: "HDW-109-M", type: "Return", supplier: "Zenith Elec.", unit: "Piece", qty: 5, date: "Oct 23, 2023 09:15", status: "SUCCESS" },
];

const initialStockOut = [
  { id: 1, sku: "SKU-88231-Y", type: "Sale", destination: "WH-North (A-12)", unit: "Piece", qty: 12, date: "Oct 24, 2023 15:40", status: "SUCCESS" },
  { id: 2, sku: "PRT-3391-C", type: "Internal Use", destination: "WH-East (G-55)", unit: "Box", qty: 8, date: "Oct 23, 2023 13:10", status: "SUCCESS" },
];

/* ---------- Live camera scanner ---------- */
function ScannerModal({ onScan, onClose }) {
  const scannerRef = useRef(null);
  const startedRef = useRef(false);
  const containerId = "barcode-scanner-region";

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    const scanner = new Html5Qrcode(containerId);
    scannerRef.current = scanner;
    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 150 } },
        (decodedText) => { onScan(decodedText); stopScanner(); },
        () => {}
      )
      .catch((err) => console.error("Camera start failed:", err));
    return () => { stopScanner(); startedRef.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopScanner = () => {
    const scanner = scannerRef.current;
    if (scanner && scanner.isScanning) scanner.stop().then(() => scanner.clear()).catch(() => {});
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[70] px-4">
      <div className="bg-white rounded-xl w-full max-w-md p-5 relative">
        <button onClick={() => { stopScanner(); onClose(); }} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X size={20} />
        </button>
        <h3 className="text-sm font-semibold text-gray-800 mb-4">Scan Barcode / QR Code</h3>
        <div id={containerId} className="w-full rounded-lg overflow-hidden bg-black min-h-[250px]" />
        <p className="text-xs text-gray-400 mt-3 text-center">Point your camera at a barcode or QR code</p>
      </div>
    </div>
  );
}

/* ---------- Scan + upload block, shared by both modals ---------- */
function ProductScanBlock({ barcode, setBarcode, onOpenScanner }) {
  const fileInputRef = useRef(null);
  const [decoding, setDecoding] = useState(false);
  const [decodeError, setDecodeError] = useState("");

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDecodeError("");
    setDecoding(true);
    try {
      const tempId = "barcode-image-decode-region";
      let tempDiv = document.getElementById(tempId);
      if (!tempDiv) {
        tempDiv = document.createElement("div");
        tempDiv.id = tempId;
        tempDiv.style.display = "none";
        document.body.appendChild(tempDiv);
      }
      const scanner = new Html5Qrcode(tempId);
      const result = await scanner.scanFile(file, false);
      setBarcode(result);
      scanner.clear();
    } catch (err) {
      setDecodeError("Could not read a barcode from that image. Try another photo or enter it manually.");
    } finally {
      setDecoding(false);
      e.target.value = "";
    }
  };

  return (
    <FormField label="Product Scan & Identification">
      <div className="grid grid-cols-2 gap-3">
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={decoding}
          className="border-2 border-dashed border-gray-200 rounded-lg py-6 flex flex-col items-center justify-center gap-1.5 text-gray-500 hover:bg-gray-50 hover:border-blue-300 transition-colors disabled:opacity-50"
        >
          <ImageUp size={22} />
          <span className="text-xs font-semibold">{decoding ? "Reading..." : "Upload Barcode Image"}</span>
        </button>
        <button
          onClick={onOpenScanner}
          className="border-2 border-dashed border-gray-200 rounded-lg py-6 flex flex-col items-center justify-center gap-1.5 text-blue-900 hover:bg-blue-50/50 transition-colors"
        >
          <ScanBarcode size={22} />
          <span className="text-xs font-semibold">Connect Scanner or Tap to Scan</span>
        </button>
      </div>
      {decodeError && <p className="text-xs text-red-500 mt-2">{decodeError}</p>}
      <input
        type="text"
        value={barcode}
        onChange={(e) => setBarcode(e.target.value)}
        placeholder="Enter barcode manually..."
        className={`${inputClass} mt-3`}
      />
    </FormField>
  );
}

/* ============================================================
   Stock In modal — Import/Return, supplier, scan, qty, date
   ============================================================ */
function StockInModal({ onClose, onSave, item }) {
  const isEdit = !!item;
  const [stockType, setStockType] = useState(item?.type ?? "Import");
  const [supplier, setSupplier] = useState(item?.supplier === "--" ? "" : item?.supplier ?? "");
  const [barcode, setBarcode] = useState(item?.sku ?? "");
  const [unit, setUnit] = useState(item?.unit ?? "");
  const [quantity, setQuantity] = useState(item?.qty ?? 1);
  const [transactionDate, setTransactionDate] = useState(item?.date ? toLocalDateTime(item.date) : getCurrentDateTimeLocal());
  const [showScanner, setShowScanner] = useState(false);
  const [modalStatus, setModalStatus] = useState(null);

  useEffect(() => {
    if (item) {
      setStockType(item.type || "Import");
      setSupplier(item.supplier === "--" ? "" : item.supplier || "");
      setBarcode(item.sku || "");
      setUnit(item.unit || "");
      setQuantity(item.qty || 1);
      setTransactionDate(item.date ? toLocalDateTime(item.date) : getCurrentDateTimeLocal());
      setModalStatus(null);
    } else {
      resetForm();
    }
  }, [item]);

  const resetForm = () => {
    setStockType("Import");
    setSupplier("");
    setBarcode("");
    setUnit("");
    setQuantity(1);
    setTransactionDate(getCurrentDateTimeLocal());
    setModalStatus(null);
  };

  const handleSave = () => {
    if (!barcode || (stockType === "Import" && !supplier) || !unit) {
      setModalStatus("error");
      return;
    }
    onSave({
      id: item?.id,
      sku: barcode,
      type: stockType,
      supplier: stockType === "Return" ? "--" : supplier,
      unit,
      qty: quantity,
      date: formatReadableDate(transactionDate),
      status: "SUCCESS",
    });
    setModalStatus("success");
  };

  const handleCloseResult = () => {
    const wasSuccess = modalStatus === "success";
    setModalStatus(null);
    if (wasSuccess) onClose();
  };

  const handleResetDate = () => setTransactionDate(getCurrentDateTimeLocal());

  return (
    <>
      <Modal
        title="New Stock In"
        subtitle="Process new inventory arrivals. Ensure all fields are verified."
        onClose={onClose}
        footer={
          <>
            <Button variant="secondary" onClick={resetForm}>Clear Form</Button>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave}>Process Stock In</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Stock In Type">
              <div className="flex gap-2">
                <button onClick={() => setStockType("Import")} className={`flex-1 py-2 rounded-md text-sm font-semibold ${stockType === "Import" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Import</button>
                <button onClick={() => setStockType("Return")} className={`flex-1 py-2 rounded-md text-sm font-semibold ${stockType === "Return" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Return</button>
              </div>
            </FormField>
            <FormField label="Supplier">
              <select value={supplier} onChange={(e) => setSupplier(e.target.value)} disabled={stockType === "Return"} className={`${inputClass} text-gray-600 disabled:bg-gray-50 disabled:text-gray-400`}>
                <option value="">{stockType === "Return" ? "Not required for returns" : "Select Supplier"}</option>
                <option>Global Logistics</option>
                <option>Apex Mfg.</option>
                <option>Zenith Elec.</option>
              </select>
            </FormField>
          </div>

          <ProductScanBlock barcode={barcode} setBarcode={setBarcode} onOpenScanner={() => setShowScanner(true)} />

          <div className="grid grid-cols-3 gap-4">
            <FormField label="Quantity (Units)">
              <div className="flex items-center border border-gray-300 rounded-md overflow-hidden">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-3 py-2 text-gray-500 hover:bg-gray-50"><Minus size={14} /></button>
                <span className="flex-1 text-center text-sm font-semibold">{quantity}</span>
                <button onClick={() => setQuantity((q) => q + 1)} className="px-3 py-2 text-gray-500 hover:bg-gray-50"><Plus size={14} /></button>
              </div>
            </FormField>
            <FormField label="Unit">
              <select value={unit} onChange={(e) => setUnit(e.target.value)} className={inputClass}>
                <option value="">Select Unit</option>
                <option value="Piece">Piece</option>
                <option value="Box">Box</option>
                <option value="Carton">Carton</option>
                <option value="Pallet">Pallet</option>
              </select>
            </FormField>
            <FormField label="Transaction Date">
              <div className="relative">
                <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input type="datetime-local" value={transactionDate} onChange={(e) => setTransactionDate(e.target.value)} className={`${inputClass} pl-9`} />
              </div>
              <button type="button" onClick={handleResetDate} className="text-xs font-semibold text-blue-900 mt-2">Reset to Now</button>
            </FormField>
          </div>
        </div>
      </Modal>

      <ResultModal
        status={modalStatus}
        title="Stock Processed"
        successMessage="The inventory shipment has been recorded successfully in the system."
        errorMessage={stockType === "Import" ? "Please select a supplier and enter a barcode before processing." : "Please enter a barcode before processing."}
        onClose={handleCloseResult}
      />
      {showScanner && (
        <ScannerModal onScan={(code) => { setBarcode(code); setShowScanner(false); }} onClose={() => setShowScanner(false)} />
      )}
    </>
  );
}

/* ============================================================
   Stock Out modal — Sale/Internal Use, destination, scan, qty, date
   ============================================================ */
function StockOutModal({ onClose, onSave, item }) {
  const isEdit = !!item;
  const [outType, setOutType] = useState(item?.type ?? "Sale");
  const [destination, setDestination] = useState(item?.destination === "--" ? "" : item?.destination ?? "");
  const [barcode, setBarcode] = useState(item?.sku ?? "");
  const [unit, setUnit] = useState(item?.unit ?? "");
  const [quantity, setQuantity] = useState(item?.qty ?? 1);
  const [transactionDate, setTransactionDate] = useState(item?.date ? toLocalDateTime(item.date) : getCurrentDateTimeLocal());
  const [showScanner, setShowScanner] = useState(false);
  const [modalStatus, setModalStatus] = useState(null);

  useEffect(() => {
    if (item) {
      setOutType(item.type || "Sale");
      setDestination(item.destination === "--" ? "" : item.destination || "");
      setBarcode(item.sku || "");
      setUnit(item.unit || "");
      setQuantity(item.qty || 1);
      setTransactionDate(item.date ? toLocalDateTime(item.date) : getCurrentDateTimeLocal());
      setModalStatus(null);
    } else {
      resetForm();
    }
  }, [item]);

  const resetForm = () => {
    setOutType("Sale");
    setDestination("");
    setBarcode("");
    setUnit("");
    setQuantity(1);
    setTransactionDate(getCurrentDateTimeLocal());
    setModalStatus(null);
  };

  const handleSave = () => {
    if (!barcode || (outType === "Sale" && !destination) || !unit) {
      setModalStatus("error");
      return;
    }
    onSave({
      id: item?.id,
      sku: barcode,
      type: outType,
      destination: outType === "Internal Use" ? "--" : destination,
      unit,
      qty: quantity,
      date: formatReadableDate(transactionDate),
      status: "SUCCESS",
    });
    setModalStatus("success");
  };

  const handleCloseResult = () => {
    const wasSuccess = modalStatus === "success";
    setModalStatus(null);
    if (wasSuccess) onClose();
  };

  const handleResetDate = () => setTransactionDate(getCurrentDateTimeLocal());
  return (
    <>
      <Modal
        title="New Stock Out"
        subtitle="Record outgoing inventory. Ensure all fields are verified."
        onClose={onClose}
        footer={
          <>
            <Button variant="secondary" onClick={resetForm}>Clear Form</Button>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave}>Process Stock Out</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Stock Out Type">
              <div className="flex gap-2">
                <button onClick={() => setOutType("Sale")} className={`flex-1 py-2 rounded-md text-sm font-semibold ${outType === "Sale" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Sale</button>
                <button onClick={() => setOutType("Internal Use")} className={`flex-1 py-2 rounded-md text-sm font-semibold ${outType === "Internal Use" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Internal Use</button>
              </div>
            </FormField>
            <FormField label="Destination Branch">
              <select value={destination} onChange={(e) => setDestination(e.target.value)} disabled={outType === "Internal Use"} className={`${inputClass} text-gray-600 disabled:bg-gray-50 disabled:text-gray-400`}>
                <option value="">{outType === "Internal Use" ? "Not required for internal use" : "Select Branch"}</option>
                <option>WH-North (A-12)</option>
                <option>WH-South (D-02)</option>
                <option>WH-East (G-55)</option>
              </select>
            </FormField>
          </div>

          <ProductScanBlock barcode={barcode} setBarcode={setBarcode} onOpenScanner={() => setShowScanner(true)} />

          <div className="grid grid-cols-3 gap-4">
            <FormField label="Quantity (Units)">
              <div className="flex items-center border border-gray-300 rounded-md overflow-hidden">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-3 py-2 text-gray-500 hover:bg-gray-50"><Minus size={14} /></button>
                <span className="flex-1 text-center text-sm font-semibold">{quantity}</span>
                <button onClick={() => setQuantity((q) => q + 1)} className="px-3 py-2 text-gray-500 hover:bg-gray-50"><Plus size={14} /></button>
              </div>
            </FormField>
            <FormField label="Unit">
              <select value={unit} onChange={(e) => setUnit(e.target.value)} className={inputClass}>
                <option value="">Select Unit</option>
                <option value="Piece">Piece</option>
                <option value="Box">Box</option>
                <option value="Carton">Carton</option>
                <option value="Pallet">Pallet</option>
              </select>
            </FormField>
            <FormField label="Transaction Date">
              <div className="relative">
                <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input type="datetime-local" value={transactionDate} onChange={(e) => setTransactionDate(e.target.value)} className={`${inputClass} pl-9`} />
              </div>
              <button type="button" onClick={handleResetDate} className="text-xs font-semibold text-blue-900 mt-2">Reset to Now</button>
            </FormField>
          </div>
        </div>
      </Modal>

      <ResultModal
        status={modalStatus}
        title="Stock Processed"
        successMessage="The stock out request has been recorded successfully in the system."
        errorMessage={outType === "Sale" ? "Please select a destination branch and enter a barcode before processing." : "Please enter a barcode before processing."}
        onClose={handleCloseResult}
      />
      {showScanner && (
        <ScannerModal onScan={(code) => { setBarcode(code); setShowScanner(false); }} onClose={() => setShowScanner(false)} />
      )}
    </>
  );
}

/* ============================================================
   Stock In tab — list + "New Stock In" modal button
   ============================================================ */
function StockInTab() {
  const [records, setRecords] = useState(initialStockIn);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const filtered = records.filter((r) => r.sku.toLowerCase().includes(search.toLowerCase()));

  const handleSave = (entry) => {
    setRecords((prev) => {
      if (entry.id) {
        return prev.map((record) => (record.id === entry.id ? entry : record));
      }
      return [{ id: prev.length + 1, ...entry }, ...prev];
    });
  };

  const handleEdit = (record) => {
    setEditItem(record);
    setShowModal(true);
  };

  const handleDelete = (record) => {
    if (window.confirm(`Delete stock in record ${record.sku}? This cannot be undone.`)) {
      setRecords((prev) => prev.filter((item) => item.id !== record.id));
    }
  };

  const columns = [
    { key: "sku", label: "Barcode", render: (r) => <span className="font-semibold text-blue-900">{r.sku}</span> },
    { key: "type", label: "Type", render: (r) => <Badge tone={r.type === "Import" ? "info" : "warning"}>{r.type}</Badge> },
    { key: "supplier", label: "Supplier" },
    { key: "unit", label: "UOM" },
    { key: "qty", label: "Quantity", render: (r) => <span className="font-semibold text-emerald-600">+{r.qty}</span> },
    { key: "date", label: "Date" },
    { key: "status", label: "Status", render: (r) => <Badge tone="success">{r.status}</Badge> },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div className="flex items-center gap-3">
          <button onClick={() => handleEdit(r)} className="text-blue-900 hover:text-blue-700" title="Edit">
            <Pencil size={16} />
          </button>
          <button onClick={() => handleDelete(r)} className="text-red-500 hover:text-red-600" title="Delete">
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by Barcode..." className="w-full border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5" />
        </div>
        <Button icon={Plus} onClick={() => setShowModal(true)}>New Stock In</Button>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey="id"
        emptyText="No stock in records found."
        footer={<p className="text-xs text-gray-500">Showing {filtered.length} of {records.length} records</p>}
      />

      {showModal && <StockInModal item={editItem} onClose={() => { setShowModal(false); setEditItem(null); }} onSave={(entry) => { handleSave(entry); setEditItem(null); }} />}
    </div>
  );
}

/* ============================================================
   Stock Out tab — list + "New Stock Out" modal button
   ============================================================ */
function StockOutTab() {
  const [records, setRecords] = useState(initialStockOut);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const filtered = records.filter((r) => r.sku.toLowerCase().includes(search.toLowerCase()));

  const handleSave = (entry) => {
    setRecords((prev) => {
      if (entry.id) {
        return prev.map((record) => (record.id === entry.id ? entry : record));
      }
      return [{ id: prev.length + 1, ...entry }, ...prev];
    });
  };

  const handleEdit = (record) => {
    setEditItem(record);
    setShowModal(true);
  };

  const handleDelete = (record) => {
    if (window.confirm(`Delete stock out record ${record.sku}? This cannot be undone.`)) {
      setRecords((prev) => prev.filter((item) => item.id !== record.id));
    }
  };

  const columns = [
    { key: "sku", label: "Barcode", render: (r) => <span className="font-semibold text-blue-900">{r.sku}</span> },
    { key: "type", label: "Type", render: (r) => <Badge tone={r.type === "Sale" ? "danger" : "warning"}>{r.type}</Badge> },
    { key: "destination", label: "Destination" },
    { key: "unit", label: "UOM" },
    { key: "qty", label: "Quantity", render: (r) => <span className="font-semibold text-red-500">-{r.qty}</span> },
    { key: "date", label: "Date" },
    { key: "status", label: "Status", render: (r) => <Badge tone="success">{r.status}</Badge> },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div className="flex items-center gap-3">
          <button onClick={() => handleEdit(r)} className="text-blue-900 hover:text-blue-700" title="Edit">
            <Pencil size={16} />
          </button>
          <button onClick={() => handleDelete(r)} className="text-red-500 hover:text-red-600" title="Delete">
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by Barcode..." className="w-full border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5" />
        </div>
        <Button icon={Plus} onClick={() => setShowModal(true)}>New Stock Out</Button>
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey="id"
        emptyText="No stock out records found."
        footer={<p className="text-xs text-gray-500">Showing {filtered.length} of {records.length} records</p>}
      />

      {showModal && <StockOutModal item={editItem} onClose={() => { setShowModal(false); setEditItem(null); }} onSave={(entry) => { handleSave(entry); setEditItem(null); }} />}
    </div>
  );
}

/* ============================================================
   MAIN PAGE — only two tabs now: Stock In / Stock Out
   ============================================================ */
export default function StockControl() {
  const [activeTab, setActiveTab] = useState("in");

  const tabs = [
    { key: "in", label: "Stock In" },
    { key: "out", label: "Stock Out" },
  ];

  return (
    <>
      <PageHeader
        title="Stock Control"
        subtitle="Manage inventory movement across stock in and stock out transactions."
      />

      <TabGroup tabs={tabs} active={activeTab} onChange={setActiveTab} />

      {activeTab === "in" && <StockInTab />}
      {activeTab === "out" && <StockOutTab />}
    </>
  );
}