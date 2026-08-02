import React, { useState, useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Plus, ScanBarcode, ImageUp, Calendar, Minus, X, Pencil, Trash2, Eye } from "lucide-react";
import {
  PageHeader, Card, Badge, Button, TabGroup, DataTable, Modal,
  FormField, ResultModal, FilterBar, DeleteConfirmModal, inputClass,
} from "../components/ui";

function nowLocal() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

/* ---------- Mock data (replace with API calls) ---------- */
const initialStockIn = [
  { id: 1, sku: "SKU-29301-X", type: "Import", supplier: "Global Logistics", qty: 25, date: "Oct 24, 2023 14:29" },
  { id: 2, sku: "BTL-4402-Z", type: "Import", supplier: "Apex Mfg.", qty: 100, date: "Oct 24, 2023 11:05" },
  { id: 3, sku: "HDW-109-M", type: "Return", supplier: "Zenith Elec.", qty: 5, date: "Oct 23, 2023 09:15" },
];

const initialStockOut = [
  { id: 1, sku: "SKU-88231-Y", type: "Sale", destination: "WH-North (A-12)", qty: 12, date: "Oct 24, 2023 15:40" },
  { id: 2, sku: "PRT-3391-C", type: "Internal Use", destination: "WH-East (G-55)", qty: 8, date: "Oct 23, 2023 13:10" },
];

/* ---------- Module tabs ---------- */
function StockTabs({ active, onChange }) {
  const tabs = [{ key: "in", label: "Stock In" }, { key: "out", label: "Stock Out" }];
  return <TabGroup tabs={tabs} active={active} onChange={onChange} />;
}

/* ---------- Live camera scanner (shared by both forms) ---------- */
function ScannerModal({ onScan, onClose }) {
  const scannerRef = useRef(null);
  const startedRef = useRef(false);
  const id = "barcode-scanner-region";

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    const scanner = new Html5Qrcode(id);
    scannerRef.current = scanner;
    const stop = () => { if (scanner.isScanning) scanner.stop().then(() => scanner.clear()).catch(() => {}); };
    scanner.start({ facingMode: "environment" }, { fps: 10, qrbox: { width: 250, height: 150 } },
      (text) => { onScan(text); stop(); }, () => {}
    ).catch(console.error);
    return () => { stop(); startedRef.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[70] px-4">
      <div className="bg-white rounded-xl w-full max-w-md p-5 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={20} /></button>
        <h3 className="text-sm font-semibold text-gray-800 mb-4">Scan Barcode / QR Code</h3>
        <div id={id} className="w-full rounded-lg overflow-hidden bg-black min-h-[250px]" />
      </div>
    </div>
  );
}

/* ---------- Scan/upload field (shared by both forms) ---------- */
function ScanField({ barcode, setBarcode, onOpenScanner }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(""); setBusy(true);
    try {
      const id = "barcode-image-decode";
      if (!document.getElementById(id)) {
        const div = document.createElement("div");
        div.id = id; div.style.display = "none";
        document.body.appendChild(div);
      }
      const scanner = new Html5Qrcode(id);
      setBarcode(await scanner.scanFile(file, false));
      scanner.clear();
    } catch { setError("Could not read a barcode from that image."); }
    finally { setBusy(false); e.target.value = ""; }
  };

  return (
    <FormField label="Product Scan & Identification">
      <div className="grid grid-cols-2 gap-3">
        <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        <button onClick={() => fileRef.current?.click()} disabled={busy} className="border-2 border-dashed border-gray-200 rounded-lg py-6 flex flex-col items-center gap-1.5 text-gray-500 hover:bg-gray-50 disabled:opacity-50">
          <ImageUp size={22} /><span className="text-xs font-semibold">{busy ? "Reading..." : "Upload Image"}</span>
        </button>
        <button onClick={onOpenScanner} className="border-2 border-dashed border-gray-200 rounded-lg py-6 flex flex-col items-center gap-1.5 text-blue-900 hover:bg-blue-50/50">
          <ScanBarcode size={22} /><span className="text-xs font-semibold">Scan with Camera</span>
        </button>
      </div>
      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
      <input type="text" value={barcode} onChange={(e) => setBarcode(e.target.value)} placeholder="Enter barcode manually..." className={`${inputClass} mt-3`} />
    </FormField>
  );
}

/* ============================================================
   TAB 1 — Stock In  → API: GET/POST/PUT/DELETE /api/stock-in
   ============================================================ */
function StockInModal({ entry, readOnly, onClose, onSave }) {
  const isEdit = !!entry;
  const [type, setType] = useState(entry?.type || "Import");
  const [supplier, setSupplier] = useState(entry?.supplier || "");
  const [barcode, setBarcode] = useState(entry?.sku || "");
  const [qty, setQty] = useState(entry?.qty || 1);
  const [date, setDate] = useState(entry?.date || nowLocal());
  const [showScanner, setShowScanner] = useState(false);
  const [modalStatus, setModalStatus] = useState(null);

  const handleSave = () => {
    if (!barcode || (type === "Import" && !supplier)) return setModalStatus("error");
    onSave({ ...entry, sku: barcode, type, supplier: type === "Return" ? "--" : supplier, qty, date }); // TODO: POST/PUT /api/stock-in
    setModalStatus("success");
  };

  return (
    <>
      <Modal
        title={readOnly ? "Stock In Details" : isEdit ? "Edit Stock In" : "New Stock In"}
        subtitle={readOnly ? `SKU: ${entry.sku}` : "Process new inventory arrivals."}
        onClose={onClose}
        footer={
          readOnly
            ? <Button className="w-full" onClick={onClose}>Close</Button>
            : <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={handleSave}>{isEdit ? "Save Changes" : "Process Stock In"}</Button></>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Type">
              {readOnly ? <Badge tone={type === "Import" ? "info" : "warning"}>{type}</Badge> : (
                <div className="flex gap-2">
                  <button onClick={() => setType("Import")} className={`flex-1 py-2 rounded-md text-sm font-semibold ${type === "Import" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Import</button>
                  <button onClick={() => setType("Return")} className={`flex-1 py-2 rounded-md text-sm font-semibold ${type === "Return" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Return</button>
                </div>
              )}
            </FormField>
            <FormField label="Supplier">
              {readOnly ? <p className="text-sm text-gray-700">{supplier || "--"}</p> : (
                <select value={supplier} onChange={(e) => setSupplier(e.target.value)} disabled={type === "Return"} className={`${inputClass} text-gray-600 disabled:bg-gray-50`}>
                  <option value="">{type === "Return" ? "Not required" : "Select Supplier"}</option>
                  <option>Global Logistics</option><option>Apex Mfg.</option><option>Zenith Elec.</option>
                </select>
              )}
            </FormField>
          </div>

          {readOnly ? (
            <FormField label="Barcode / SKU"><p className="text-sm font-semibold text-blue-900">{barcode}</p></FormField>
          ) : (
            <ScanField barcode={barcode} setBarcode={setBarcode} onOpenScanner={() => setShowScanner(true)} />
          )}

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Quantity">
              {readOnly ? <p className="text-sm font-semibold text-emerald-600">+{qty}</p> : (
                <div className="flex items-center border border-gray-300 rounded-md overflow-hidden">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2 text-gray-500 hover:bg-gray-50"><Minus size={14} /></button>
                  <span className="flex-1 text-center text-sm font-semibold">{qty}</span>
                  <button onClick={() => setQty((q) => q + 1)} className="px-3 py-2 text-gray-500 hover:bg-gray-50"><Plus size={14} /></button>
                </div>
              )}
            </FormField>
            <FormField label="Date">
              {readOnly ? <p className="text-sm text-gray-700">{date}</p> : (
                <div className="relative">
                  <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} className={`${inputClass} pl-9`} />
                </div>
              )}
            </FormField>
          </div>
        </div>
      </Modal>
      {!readOnly && (
        <ResultModal status={modalStatus} title="Stock Processed" successMessage="Recorded successfully." errorMessage="Fill in required fields and barcode." onClose={() => { setModalStatus(null); if (modalStatus === "success") onClose(); }} />
      )}
      {showScanner && <ScannerModal onScan={(c) => { setBarcode(c); setShowScanner(false); }} onClose={() => setShowScanner(false)} />}
    </>
  );
}

function StockInTab() {
  const [records, setRecords] = useState(initialStockIn); // TODO: fetch GET /api/stock-in
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [modal, setModal] = useState(null); // null | "create" | { mode: "edit"|"view", entry }
  const [deleteRec, setDeleteRec] = useState(null);

  const filtered = records.filter((r) => r.sku.toLowerCase().includes(search.toLowerCase()) && (!type || r.type === type));

  const handleSave = (data) => setRecords((prev) => {
    const current = modal !== "create" && modal.mode === "edit" ? modal.entry : null;
    const exists = current && prev.some((r) => r.id === current.id);
    return exists ? prev.map((r) => (r.id === current.id ? data : r)) : [{ id: prev.length + 1, ...data }, ...prev];
  });

  const columns = [
    { key: "sku", label: "SKU", render: (r) => <span className="font-semibold text-blue-900">{r.sku}</span> },
    { key: "type", label: "Type", render: (r) => <Badge tone={r.type === "Import" ? "info" : "warning"}>{r.type}</Badge> },
    { key: "supplier", label: "Supplier" },
    { key: "qty", label: "Qty", render: (r) => <span className="font-semibold text-emerald-600">+{r.qty}</span> },
    { key: "date", label: "Date" },
    { key: "actions", label: "Actions", render: (r) => (
      <div className="flex items-center gap-3">
        <button onClick={() => setModal({ mode: "view", entry: r })} className="text-gray-500 hover:text-gray-700" title="View"><Eye size={15} /></button>
        <button onClick={() => setModal({ mode: "edit", entry: r })} className="text-blue-900 hover:text-blue-700" title="Edit"><Pencil size={15} /></button>
        <button onClick={() => setDeleteRec(r)} className="text-red-500 hover:text-red-600" title="Delete"><Trash2 size={15} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-lg font-bold text-gray-900">Stock In Records</h3>
        <Button icon={Plus} onClick={() => setModal("create")}>New Stock In</Button>
      </div>
      <FilterBar search={search} setSearch={setSearch} searchPlaceholder="Search by SKU..." filters={[
        { label: "All Types", value: type, onChange: setType, options: ["Import", "Return"] },
      ]} />
      <DataTable columns={columns} rows={filtered} rowKey="id" emptyText="No stock in records found." footer={<p className="text-xs text-gray-500">Showing {filtered.length} of {records.length} records</p>} />
      {modal && (
        <StockInModal
          entry={modal === "create" ? null : modal.entry}
          readOnly={modal !== "create" && modal.mode === "view"}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
      {deleteRec && <DeleteConfirmModal title="Delete Record" name={deleteRec.sku} onClose={() => setDeleteRec(null)} onConfirm={() => setRecords((prev) => prev.filter((r) => r.id !== deleteRec.id))} />}
    </div>
  );
}

/* ============================================================
   TAB 2 — Stock Out  → API: GET/POST/PUT/DELETE /api/stock-out
   ============================================================ */
function StockOutModal({ entry, readOnly, onClose, onSave }) {
  const isEdit = !!entry;
  const [type, setType] = useState(entry?.type || "Sale");
  const [destination, setDestination] = useState(entry?.destination || "");
  const [barcode, setBarcode] = useState(entry?.sku || "");
  const [qty, setQty] = useState(entry?.qty || 1);
  const [date, setDate] = useState(entry?.date || nowLocal());
  const [showScanner, setShowScanner] = useState(false);
  const [modalStatus, setModalStatus] = useState(null);

  const handleSave = () => {
    if (!barcode || (type === "Sale" && !destination)) return setModalStatus("error");
    onSave({ ...entry, sku: barcode, type, destination: type === "Internal Use" ? "--" : destination, qty, date }); // TODO: POST/PUT /api/stock-out
    setModalStatus("success");
  };

  return (
    <>
      <Modal
        title={readOnly ? "Stock Out Details" : isEdit ? "Edit Stock Out" : "New Stock Out"}
        subtitle={readOnly ? `SKU: ${entry.sku}` : "Record outgoing inventory."}
        onClose={onClose}
        footer={
          readOnly
            ? <Button className="w-full" onClick={onClose}>Close</Button>
            : <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={handleSave}>{isEdit ? "Save Changes" : "Process Stock Out"}</Button></>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Type">
              {readOnly ? <Badge tone={type === "Sale" ? "danger" : "warning"}>{type}</Badge> : (
                <div className="flex gap-2">
                  <button onClick={() => setType("Sale")} className={`flex-1 py-2 rounded-md text-sm font-semibold ${type === "Sale" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Sale</button>
                  <button onClick={() => setType("Internal Use")} className={`flex-1 py-2 rounded-md text-sm font-semibold ${type === "Internal Use" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Internal Use</button>
                </div>
              )}
            </FormField>
            <FormField label="Destination Branch">
              {readOnly ? <p className="text-sm text-gray-700">{destination || "--"}</p> : (
                <select value={destination} onChange={(e) => setDestination(e.target.value)} disabled={type === "Internal Use"} className={`${inputClass} text-gray-600 disabled:bg-gray-50`}>
                  <option value="">{type === "Internal Use" ? "Not required" : "Select Branch"}</option>
                  <option>WH-North (A-12)</option><option>WH-South (D-02)</option><option>WH-East (G-55)</option>
                </select>
              )}
            </FormField>
          </div>

          {readOnly ? (
            <FormField label="Barcode / SKU"><p className="text-sm font-semibold text-blue-900">{barcode}</p></FormField>
          ) : (
            <ScanField barcode={barcode} setBarcode={setBarcode} onOpenScanner={() => setShowScanner(true)} />
          )}

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Quantity">
              {readOnly ? <p className="text-sm font-semibold text-red-500">-{qty}</p> : (
                <div className="flex items-center border border-gray-300 rounded-md overflow-hidden">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2 text-gray-500 hover:bg-gray-50"><Minus size={14} /></button>
                  <span className="flex-1 text-center text-sm font-semibold">{qty}</span>
                  <button onClick={() => setQty((q) => q + 1)} className="px-3 py-2 text-gray-500 hover:bg-gray-50"><Plus size={14} /></button>
                </div>
              )}
            </FormField>
            <FormField label="Date">
              {readOnly ? <p className="text-sm text-gray-700">{date}</p> : (
                <div className="relative">
                  <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} className={`${inputClass} pl-9`} />
                </div>
              )}
            </FormField>
          </div>
        </div>
      </Modal>
      {!readOnly && (
        <ResultModal status={modalStatus} title="Stock Processed" successMessage="Recorded successfully." errorMessage="Fill in required fields and barcode." onClose={() => { setModalStatus(null); if (modalStatus === "success") onClose(); }} />
      )}
      {showScanner && <ScannerModal onScan={(c) => { setBarcode(c); setShowScanner(false); }} onClose={() => setShowScanner(false)} />}
    </>
  );
}

function StockOutTab() {
  const [records, setRecords] = useState(initialStockOut); // TODO: fetch GET /api/stock-out
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [modal, setModal] = useState(null); // null | "create" | { mode: "edit"|"view", entry }
  const [deleteRec, setDeleteRec] = useState(null);

  const filtered = records.filter((r) => r.sku.toLowerCase().includes(search.toLowerCase()) && (!type || r.type === type));

  const handleSave = (data) => setRecords((prev) => {
    const current = modal !== "create" && modal.mode === "edit" ? modal.entry : null;
    const exists = current && prev.some((r) => r.id === current.id);
    return exists ? prev.map((r) => (r.id === current.id ? data : r)) : [{ id: prev.length + 1, ...data }, ...prev];
  });

  const columns = [
    { key: "sku", label: "SKU", render: (r) => <span className="font-semibold text-blue-900">{r.sku}</span> },
    { key: "type", label: "Type", render: (r) => <Badge tone={r.type === "Sale" ? "danger" : "warning"}>{r.type}</Badge> },
    { key: "destination", label: "Destination" },
    { key: "qty", label: "Qty", render: (r) => <span className="font-semibold text-red-500">-{r.qty}</span> },
    { key: "date", label: "Date" },
    { key: "actions", label: "Actions", render: (r) => (
      <div className="flex items-center gap-3">
        <button onClick={() => setModal({ mode: "view", entry: r })} className="text-gray-500 hover:text-gray-700" title="View"><Eye size={15} /></button>
        <button onClick={() => setModal({ mode: "edit", entry: r })} className="text-blue-900 hover:text-blue-700" title="Edit"><Pencil size={15} /></button>
        <button onClick={() => setDeleteRec(r)} className="text-red-500 hover:text-red-600" title="Delete"><Trash2 size={15} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-lg font-bold text-gray-900">Stock Out Records</h3>
        <Button icon={Plus} onClick={() => setModal("create")}>New Stock Out</Button>
      </div>
      <FilterBar search={search} setSearch={setSearch} searchPlaceholder="Search by SKU..." filters={[
        { label: "All Types", value: type, onChange: setType, options: ["Sale", "Internal Use"] },
      ]} />
      <DataTable columns={columns} rows={filtered} rowKey="id" emptyText="No stock out records found." footer={<p className="text-xs text-gray-500">Showing {filtered.length} of {records.length} records</p>} />
      {modal && (
        <StockOutModal
          entry={modal === "create" ? null : modal.entry}
          readOnly={modal !== "create" && modal.mode === "view"}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
      {deleteRec && <DeleteConfirmModal title="Delete Record" name={deleteRec.sku} onClose={() => setDeleteRec(null)} onConfirm={() => setRecords((prev) => prev.filter((r) => r.id !== deleteRec.id))} />}
    </div>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function StockControl() {
  const [activeTab, setActiveTab] = useState("in");
  return (
    <>
      <PageHeader title="Stock Control" subtitle="Manage inventory movement across stock in and stock out." />
      <StockTabs active={activeTab} onChange={setActiveTab} />
      {activeTab === "in" && <StockInTab />}
      {activeTab === "out" && <StockOutTab />}
    </>
  );
}