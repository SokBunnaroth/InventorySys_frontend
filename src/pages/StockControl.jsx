import React, { useState, useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import {
  Plus,
  ScanBarcode,
  ImageUp,
  Calendar,
  Minus,
  X,
  Pencil,
  Trash2,
  Eye,
} from "lucide-react";
import {
  PageHeader,
  Badge,
  Button,
  TabGroup,
  DataTable,
  Modal,
  FormField,
  ResultModal,
  FilterBar,
  DeleteConfirmModal,
  inputClass,
} from "../components/ui";
import { apiRequest } from "../Service/api.js";

function nowLocal() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

/* ---------- Module tabs ---------- */
function StockTabs({ active, onChange }) {
  const tabs = [
    { key: "in", label: "Stock In" },
    { key: "out", label: "Stock Out" },
  ];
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
    const stop = () => {
      if (scanner.isScanning)
        scanner
          .stop()
          .then(() => scanner.clear())
          .catch(() => {});
    };
    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 150 } },
        (text) => {
          onScan(text);
          stop();
        },
        () => {},
      )
      .catch(console.error);
    return () => {
      stop();
      startedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[70] px-4">
      <div className="bg-white rounded-xl w-full max-w-md p-5 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X size={20} />
        </button>
        <h3 className="text-sm font-semibold text-gray-800 mb-4">
          Scan Barcode / QR Code
        </h3>
        <div
          id={id}
          className="w-full rounded-lg overflow-hidden bg-black min-h-[250px]"
        />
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
    setError("");
    setBusy(true);
    try {
      const id = "barcode-image-decode";
      if (!document.getElementById(id)) {
        const div = document.createElement("div");
        div.id = id;
        div.style.display = "none";
        document.body.appendChild(div);
      }
      const scanner = new Html5Qrcode(id);
      setBarcode(await scanner.scanFile(file, false));
      scanner.clear();
    } catch {
      setError("Could not read a barcode from that image.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  return (
    <FormField label="Product Scan & Identification">
      <div className="grid grid-cols-2 gap-3">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="border-2 border-dashed border-gray-200 rounded-lg py-6 flex flex-col items-center gap-1.5 text-gray-500 hover:bg-gray-50 disabled:opacity-50"
        >
          <ImageUp size={22} />
          <span className="text-xs font-semibold">
            {busy ? "Reading..." : "Upload Image"}
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenScanner}
          className="border-2 border-dashed border-gray-200 rounded-lg py-6 flex flex-col items-center gap-1.5 text-blue-900 hover:bg-blue-50/50"
        >
          <ScanBarcode size={22} />
          <span className="text-xs font-semibold">Scan with Camera</span>
        </button>
      </div>
      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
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
   TAB 1 — Stock In  → API: stock_in.php
   ============================================================ */
function StockInModal({ entry, readOnly, onClose, onSaveSuccess }) {
  const isEdit = !!entry;
  const [entryType, setEntryType] = useState(entry?.type || "Import");
  const [employeeId, setEmployeeId] = useState(entry?.employee_id || "1");
  const [branchId, setBranchId] = useState(entry?.branch_id || "1");
  const [referenceNo, setReferenceNo] = useState(entry?.reference_no || "");
  const [stockDate, setStockDate] = useState(entry?.stock_date || nowLocal());
  const [note, setNote] = useState(entry?.note || "");

  const [productId, setProductId] = useState(entry?.sku || "");
  const [qty, setQty] = useState(entry?.qty || 1);
  const [unitCost, setUnitCost] = useState(entry?.unit_cost || "");
  const [expiryDate, setExpiryDate] = useState(entry?.expiry_date || "");

  const [showScanner, setShowScanner] = useState(false);
  const [modalStatus, setModalStatus] = useState(null);

  const handleSave = async () => {
    if (!employeeId || !branchId || (!readOnly && !productId)) {
      return setModalStatus("error");
    }

    const payload = {
      employee_id: employeeId,
      branch_id: branchId,
      reference_no: referenceNo || null,
      stock_date: stockDate,
      note: entryType === "Return" ? `[RETURN REMARK]: ${note}` : note || null,
      items: [
        {
          product_id: productId,
          quantity: qty,
          unit_cost: unitCost || 0.0,
          expiry_date: expiryDate || null,
        },
      ],
    };

    try {
      if (isEdit) {
        const editId = entry.stock_in_id || entry.id;
        await apiRequest(`stock_in.php?id=${editId}`, "PUT", payload);
      } else {
        await apiRequest("stock_in.php", "POST", payload);
      }
      setModalStatus("success");
    } catch {
      setModalStatus("error");
    }
  };

  return (
    <>
      <Modal
        title={
          readOnly
            ? "Stock In Details"
            : isEdit
              ? "Edit Stock In"
              : "New Stock In"
        }
        subtitle={
          readOnly
            ? `Reference: ${referenceNo || entry?.stock_in_id}`
            : "Process new inventory arrivals or returns."
        }
        onClose={onClose}
        footer={
          readOnly ? (
            <Button className="w-full" onClick={onClose}>
              Close
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                {isEdit ? "Save Changes" : "Process Stock In"}
              </Button>
            </>
          )
        }
      >
        <div className="space-y-4">
          <FormField label="Entry Classification">
            {readOnly ? (
              <Badge tone={entryType === "Import" ? "info" : "warning"}>
                {entryType}
              </Badge>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEntryType("Import")}
                  className={`flex-1 py-2 rounded-md text-sm font-semibold ${entryType === "Import" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}
                >
                  Standard Import
                </button>
                <button
                  type="button"
                  onClick={() => setEntryType("Return")}
                  className={`flex-1 py-2 rounded-md text-sm font-semibold ${entryType === "Return" ? "bg-amber-600 text-white" : "border border-gray-300 text-gray-600"}`}
                >
                  Return Remark
                </button>
              </div>
            )}
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Employee ID">
              {readOnly ? (
                <p className="text-sm text-gray-700">{employeeId}</p>
              ) : (
                <input
                  type="number"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className={inputClass}
                  required
                />
              )}
            </FormField>
            <FormField label="Branch ID">
              {readOnly ? (
                <p className="text-sm text-gray-700">{branchId}</p>
              ) : (
                <input
                  type="number"
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className={inputClass}
                  required
                />
              )}
            </FormField>
          </div>

          <FormField label="Reference No.">
            {readOnly ? (
              <p className="text-sm text-gray-700">{referenceNo || "--"}</p>
            ) : (
              <input
                type="text"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                placeholder="e.g. REF-102"
                className={inputClass}
              />
            )}
          </FormField>

          {readOnly ? (
            <FormField label="Barcode / SKU">
              <p className="text-sm font-semibold text-blue-900">{productId}</p>
            </FormField>
          ) : (
            <ScanField
              barcode={productId}
              setBarcode={setProductId}
              onOpenScanner={() => setShowScanner(true)}
            />
          )}

          <div className="grid grid-cols-3 gap-3">
            <FormField label="Quantity">
              {readOnly ? (
                <p className="text-sm font-semibold text-emerald-600">+{qty}</p>
              ) : (
                <div className="flex items-center border border-gray-300 rounded-md overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 text-gray-500 hover:bg-gray-50"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="flex-1 text-center text-sm font-semibold">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="px-3 py-2 text-gray-500 hover:bg-gray-50"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              )}
            </FormField>
            {!readOnly && (
              <>
                <FormField label="Unit Cost ($)">
                  <input
                    type="number"
                    step="0.01"
                    value={unitCost}
                    onChange={(e) => setUnitCost(e.target.value)}
                    placeholder="0.00"
                    className={inputClass}
                  />
                </FormField>
                <FormField label="Expiry Date">
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className={inputClass}
                  />
                </FormField>
              </>
            )}
          </div>

          <FormField label="Stock Date & Return Remark / Note">
            {readOnly ? (
              <p className="text-sm text-gray-700">
                {stockDate} — {note || "No notes"}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <Calendar
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                  <input
                    type="datetime-local"
                    value={stockDate}
                    onChange={(e) => setStockDate(e.target.value)}
                    className={`${inputClass} pl-9`}
                  />
                </div>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={
                    entryType === "Return"
                      ? "Enter return reason / remarks..."
                      : "Note / Remarks"
                  }
                  className={inputClass}
                />
              </div>
            )}
          </FormField>
        </div>
      </Modal>

      {!readOnly && (
        <ResultModal
          status={modalStatus}
          title="Stock Processed"
          successMessage="Recorded successfully."
          errorMessage="Fill in required fields and barcode."
          onClose={() => {
            setModalStatus(null);
            if (modalStatus === "success") {
              onSaveSuccess();
              onClose();
            }
          }}
        />
      )}
      {showScanner && (
        <ScannerModal
          onScan={(c) => {
            setProductId(c);
            setShowScanner(false);
          }}
          onClose={() => setShowScanner(false)}
        />
      )}
    </>
  );
}

function StockInTab() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [modal, setModal] = useState(null);
  const [deleteRec, setDeleteRec] = useState(null);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const data = await apiRequest("stock_in.php");
      const formatted = (Array.isArray(data) ? data : []).map((r) => ({
        ...r,
        id: r.stock_in_id,
        sku:
          r.reference_no ||
          r.items?.[0]?.sku ||
          r.items?.[0]?.barcode ||
          r.items?.[0]?.product_id ||
          `SKU-${r.stock_in_id}`,
        type:
          r.note && r.note.includes("[RETURN REMARK]") ? "Return" : "Import",
        supplier: r.supplier || "Global Logistics",
        qty: r.total_items || r.items?.[0]?.quantity || 1,
        date: r.stock_date || r.created_at,
      }));
      setRecords(formatted);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleDelete = async () => {
    if (!deleteRec) return;
    try {
      await apiRequest(
        `stock_in.php?id=${deleteRec.stock_in_id || deleteRec.id}`,
        "DELETE",
      );
      setDeleteRec(null);
      fetchRecords();
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = records.filter(
    (r) =>
      r.sku !== undefined &&
      r.sku !== null &&
      String(r.sku).toLowerCase().includes(search.toLowerCase()) &&
      (!type || r.type === type),
  );

  const columns = [
    {
      key: "sku",
      label: "SKU / Ref",
      render: (r) => (
        <span className="font-semibold text-blue-900">{r.sku}</span>
      ),
    },
    {
      key: "type",
      label: "Type",
      render: (r) => (
        <Badge tone={r.type === "Import" ? "info" : "warning"}>{r.type}</Badge>
      ),
    },
    { key: "supplier", label: "Supplier", render: (r) => r.supplier || "--" },
    {
      key: "qty",
      label: "Qty",
      render: (r) => (
        <span className="font-semibold text-emerald-600">+{r.qty}</span>
      ),
    },
    { key: "date", label: "Date", render: (r) => r.date || "--" },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setModal({ mode: "view", entry: r })}
            className="text-gray-500 hover:text-gray-700"
            title="View"
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            onClick={() => setModal({ mode: "edit", entry: r })}
            className="text-blue-900 hover:text-blue-700"
            title="Edit"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onClick={() => setDeleteRec(r)}
            className="text-red-500 hover:text-red-600"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-lg font-bold text-gray-900">Stock In Records</h3>
        <Button icon={Plus} onClick={() => setModal("create")}>
          New Stock In
        </Button>
      </div>
      <FilterBar
        search={search}
        setSearch={setSearch}
        searchPlaceholder="Search by SKU/Ref..."
        filters={[
          {
            label: "All Types",
            value: type,
            onChange: setType,
            options: ["Import", "Return"],
          },
        ]}
      />
      <DataTable
        columns={columns}
        rows={filtered}
        rowKey="id"
        loading={loading}
        emptyText="No stock in records found."
        footer={
          <p className="text-xs text-gray-500">
            Showing {filtered.length} of {records.length} records
          </p>
        }
      />
      {modal && (
        <StockInModal
          entry={modal === "create" ? null : modal.entry}
          readOnly={modal !== "create" && modal.mode === "view"}
          onClose={() => setModal(null)}
          onSaveSuccess={fetchRecords}
        />
      )}
      {deleteRec && (
        <DeleteConfirmModal
          title="Delete Record"
          name={deleteRec.sku}
          onClose={() => setDeleteRec(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

/* ============================================================
   TAB 2 — Stock Out  → API: stock_out.php
   ============================================================ */
function StockOutModal({ entry, readOnly, onClose, onSaveSuccess }) {
  const isEdit = !!entry;

  const hasPurpose = entry?.purpose !== null && entry?.purpose !== "";
  const [entryType, setEntryType] = useState(
    hasPurpose ? "Internal Use" : entry?.type || "Sale",
  );

  const [employeeId, setEmployeeId] = useState(entry?.employee_id || "1");
  const [branchId, setBranchId] = useState(entry?.branch_id || "1");
  const [referenceNo, setReferenceNo] = useState(entry?.reference_no || "");
  const [stockDate, setStockDate] = useState(entry?.stock_date || nowLocal());
  const [purpose, setPurpose] = useState(entry?.purpose || "");

  const [productId, setProductId] = useState(entry?.raw_product_id || "");
  const [qty, setQty] = useState(entry?.qty || 1);
  const [unitPrice, setUnitPrice] = useState(entry?.unit_price || "");

  const [showScanner, setShowScanner] = useState(false);
  const [modalStatus, setModalStatus] = useState(null);

  const handleSave = async () => {
    if (!employeeId || !branchId || (!readOnly && !productId)) {
      return setModalStatus("error");
    }

    const payload = {
      employee_id: employeeId,
      branch_id: branchId,
      reference_no: referenceNo || null,
      stock_date: stockDate,
      purpose: entryType === "Internal Use" ? purpose || null : null,
      items: [
        {
          product_id: productId,
          quantity: qty,
          selling_price: unitPrice || 0.0,
        },
      ],
    };

    try {
      if (isEdit) {
        const editId = entry.stock_out_id || entry.id;
        await apiRequest(`stock_out.php?id=${editId}`, "PUT", payload);
      } else {
        await apiRequest("stock_out.php", "POST", payload);
      }
      setModalStatus("success");
    } catch {
      setModalStatus("error");
    }
  };

  return (
    <>
      <Modal
        title={
          readOnly
            ? "Stock Out Details"
            : isEdit
              ? "Edit Stock Out"
              : "New Stock Out"
        }
        subtitle={
          readOnly
            ? `Reference: ${referenceNo || entry?.stock_out_id}`
            : "Record outgoing inventory."
        }
        onClose={onClose}
        footer={
          readOnly ? (
            <Button className="w-full" onClick={onClose}>
              Close
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                {isEdit ? "Save Changes" : "Process Stock Out"}
              </Button>
            </>
          )
        }
      >
        <div className="space-y-4">
          <FormField label="Entry Classification">
            {readOnly ? (
              <Badge tone={entryType === "Sale" ? "danger" : "warning"}>
                {entryType}
              </Badge>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEntryType("Sale")}
                  className={`flex-1 py-2 rounded-md text-sm font-semibold ${entryType === "Sale" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}
                >
                  Standard Sale
                </button>
                <button
                  type="button"
                  onClick={() => setEntryType("Internal Use")}
                  className={`flex-1 py-2 rounded-md text-sm font-semibold ${entryType === "Internal Use" ? "bg-amber-600 text-white" : "border border-gray-300 text-gray-600"}`}
                >
                  Internal Use Remark
                </button>
              </div>
            )}
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Employee ID">
              {readOnly ? (
                <p className="text-sm text-gray-700">{employeeId}</p>
              ) : (
                <input
                  type="number"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className={inputClass}
                  required
                />
              )}
            </FormField>
            <FormField label="Branch ID">
              {readOnly ? (
                <p className="text-sm text-gray-700">{branchId}</p>
              ) : (
                <input
                  type="number"
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className={inputClass}
                  required
                />
              )}
            </FormField>
          </div>

          <FormField label="Reference No.">
            {readOnly ? (
              <p className="text-sm text-gray-700">{referenceNo || "--"}</p>
            ) : (
              <input
                type="text"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                placeholder="e.g. OUT-102"
                className={inputClass}
              />
            )}
          </FormField>

          {readOnly ? (
            <FormField label="Barcode / SKU">
              <p className="text-sm font-semibold text-blue-900">{productId}</p>
            </FormField>
          ) : (
            <ScanField
              barcode={productId}
              setBarcode={setProductId}
              onOpenScanner={() => setShowScanner(true)}
            />
          )}

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Quantity">
              {readOnly ? (
                <p className="text-sm font-semibold text-red-500">-{qty}</p>
              ) : (
                <div className="flex items-center border border-gray-300 rounded-md overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 text-gray-500 hover:bg-gray-50"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="flex-1 text-center text-sm font-semibold">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="px-3 py-2 text-gray-500 hover:bg-gray-50"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              )}
            </FormField>
            {!readOnly && (
              <FormField label="Selling Price ($)">
                <input
                  type="number"
                  step="0.01"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(e.target.value)}
                  placeholder="0.00"
                  className={inputClass}
                />
              </FormField>
            )}
          </div>

          <FormField label="Stock Date & Purpose / Internal Remark">
            {readOnly ? (
              <p className="text-sm text-gray-700">
                {stockDate} — {purpose || "No purpose specified"}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <Calendar
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                  <input
                    type="datetime-local"
                    value={stockDate}
                    onChange={(e) => setStockDate(e.target.value)}
                    className={`${inputClass} pl-9`}
                  />
                </div>
                <input
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder={
                    entryType === "Internal Use"
                      ? "Enter purpose..."
                      : "Purpose / Remarks"
                  }
                  className={inputClass}
                />
              </div>
            )}
          </FormField>
        </div>
      </Modal>

      {!readOnly && (
        <ResultModal
          status={modalStatus}
          title="Stock Processed"
          successMessage="Recorded successfully."
          errorMessage="Fill in required fields and barcode."
          onClose={() => {
            setModalStatus(null);
            if (modalStatus === "success") {
              onSaveSuccess();
              onClose();
            }
          }}
        />
      )}
      {showScanner && (
        <ScannerModal
          onScan={(c) => {
            setProductId(c);
            setShowScanner(false);
          }}
          onClose={() => setShowScanner(false)}
        />
      )}
    </>
  );
}

function StockOutTab() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [modal, setModal] = useState(null);
  const [deleteRec, setDeleteRec] = useState(null);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const data = await apiRequest("stock_out.php");
      const formatted = (Array.isArray(data) ? data : []).map((r) => {
        const isInternal = r.purpose !== null && r.purpose !== "";

        return {
          ...r,
          id: r.stock_out_id,
          raw_product_id:
            r.items?.[0]?.sku ||
            r.items?.[0]?.barcode ||
            r.items?.[0]?.product_id ||
            "",
          sku: r.reference_no || `OUT-${r.stock_out_id}`,
          type: isInternal ? "Internal Use" : "Sale",
          destination: `Branch #${r.branch_id}`,
          qty: r.total_items || r.items?.[0]?.quantity || 1,
          date: r.stock_date || r.created_at,
        };
      });
      setRecords(formatted);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleDelete = async () => {
    if (!deleteRec) return;
    try {
      await apiRequest(
        `stock_out.php?id=${deleteRec.stock_out_id || deleteRec.id}`,
        "DELETE",
      );
      setDeleteRec(null);
      fetchRecords();
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = records.filter(
    (r) =>
      r.sku !== undefined &&
      r.sku !== null &&
      String(r.sku).toLowerCase().includes(search.toLowerCase()) &&
      (!type || r.type === type),
  );

  const columns = [
    {
      key: "sku",
      label: "Reference No.",
      render: (r) => (
        <span className="font-semibold text-blue-900">{r.sku}</span>
      ),
    },
    {
      key: "type",
      label: "Type",
      render: (r) => (
        <Badge tone={r.type === "Sale" ? "danger" : "warning"}>{r.type}</Badge>
      ),
    },
    {
      key: "destination",
      label: "Destination",
      render: (r) => r.destination || "--",
    },
    {
      key: "qty",
      label: "Qty",
      render: (r) => (
        <span className="font-semibold text-red-500">-{r.qty}</span>
      ),
    },
    { key: "date", label: "Date", render: (r) => r.date || "--" },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setModal({ mode: "view", entry: r })}
            className="text-gray-500 hover:text-gray-700"
            title="View"
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            onClick={() => setModal({ mode: "edit", entry: r })}
            className="text-blue-900 hover:text-blue-700"
            title="Edit"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onClick={() => setDeleteRec(r)}
            className="text-red-500 hover:text-red-600"
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-lg font-bold text-gray-900">Stock Out Records</h3>
        <Button icon={Plus} onClick={() => setModal("create")}>
          New Stock Out
        </Button>
      </div>
      <FilterBar
        search={search}
        setSearch={setSearch}
        searchPlaceholder="Search by Reference No..."
        filters={[
          {
            label: "All Types",
            value: type,
            onChange: setType,
            options: ["Sale", "Internal Use"],
          },
        ]}
      />
      <DataTable
        columns={columns}
        rows={filtered}
        rowKey="id"
        loading={loading}
        emptyText="No stock out records found."
        footer={
          <p className="text-xs text-gray-500">
            Showing {filtered.length} of {records.length} records
          </p>
        }
      />
      {modal && (
        <StockOutModal
          entry={modal === "create" ? null : modal.entry}
          readOnly={modal !== "create" && modal.mode === "view"}
          onClose={() => setModal(null)}
          onSaveSuccess={fetchRecords}
        />
      )}
      {deleteRec && (
        <DeleteConfirmModal
          title="Delete Record"
          name={deleteRec.sku}
          onClose={() => setDeleteRec(null)}
          onConfirm={handleDelete}
        />
      )}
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
      <PageHeader
        title="Stock Control"
        subtitle="Manage inventory movement across stock in and stock out."
      />
      <StockTabs active={activeTab} onChange={setActiveTab} />
      {activeTab === "in" && <StockInTab />}
      {activeTab === "out" && <StockOutTab />}
    </>
  );
}
