import React, { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Html5Qrcode } from "html5-qrcode";
import {
  ScanBarcode, ImageUp, Calendar, Minus, Plus, RotateCcw, CheckCircle2,
  Package, Check, X, ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight,
} from "lucide-react";

function getCurrentDateTimeLocal() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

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
        (decodedText) => {
          onScan(decodedText);
          stopScanner();
        },
        () => {}
      )
      .catch((err) => console.error("Camera start failed:", err));
    return () => {
      stopScanner();
      startedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopScanner = () => {
    const scanner = scannerRef.current;
    if (scanner && scanner.isScanning) {
      scanner.stop().then(() => scanner.clear()).catch(() => {});
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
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

function ResultModal({ status, successMessage, errorMessage, onClose }) {
  if (!status) return null;
  const isSuccess = status === "success";
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl p-8 w-full max-w-sm text-center shadow-xl">
        <div className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center mb-4 ${isSuccess ? "bg-emerald-100" : "bg-red-100"}`}>
          {isSuccess ? <Check className="text-emerald-500" size={28} /> : <X className="text-red-500" size={28} />}
        </div>
        <h3 className="text-lg font-bold text-gray-900">{isSuccess ? "Stock Processed!" : "Process Failed"}</h3>
        <p className="text-sm text-gray-500 mt-2">{isSuccess ? successMessage : errorMessage}</p>
        <button
          onClick={onClose}
          className={`w-full mt-6 py-2.5 rounded-md text-sm font-semibold text-white ${isSuccess ? "bg-blue-900 hover:bg-blue-800" : "bg-gray-900 hover:bg-gray-800"}`}
        >
          {isSuccess ? "Continue" : "Dismiss"}
        </button>
      </div>
    </div>
  );
}

function StockTabs({ active, onChange }) {
  const tabs = [
    { key: "in", label: "Stock In" },
    { key: "out", label: "Stock Out" },
    { key: "history", label: "History" },
  ];
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <button
            key={tab.key}
            onClick={() => onChange(tab.key)}
            className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors ${
              isActive
                ? tab.key === "out" ? "bg-red-500 text-white"
                : tab.key === "history" ? "bg-yellow-500 text-white"
                : "bg-emerald-500 text-white"
                : "border border-gray-300 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

function RecentTransactions() {
  const transactions = [
    { sku: "SKU-29301-X", detail: "25 Units • Global Logistics", time: "14:29" },
    { sku: "BTL-4402-Z", detail: "100 Units • Apex Mfg.", time: "11:05" },
    { sku: "HDW-109-M", detail: "5 Units • Zenith Elec.", time: "09:15" },
    { sku: "SKU-29301-X", detail: "12 Units • Global Logistics", time: "Yesterday" },
  ];
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5 w-full lg:w-80 shrink-0">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-800">Recent Transactions</h3>
        <button className="text-xs font-semibold text-blue-900 hover:underline">View History</button>
      </div>
      <div className="space-y-4">
        {transactions.map((t, i) => (
          <div key={i} className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-md bg-gray-100 flex items-center justify-center shrink-0">
                <Package size={16} className="text-gray-500" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">{t.sku}</p>
                <p className="text-xs text-gray-400">{t.detail}</p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-gray-400">{t.time}</p>
              <p className="text-[11px] font-semibold text-emerald-500">SUCCESS</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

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
    <div className="bg-white rounded-lg border border-gray-200 p-5">
      <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase mb-3">
        Product Scan &amp; Identification
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={decoding}
          className="border-2 border-dashed border-gray-200 rounded-lg py-8 flex flex-col items-center justify-center gap-2 text-gray-500 hover:bg-gray-50 hover:border-blue-300 transition-colors disabled:opacity-50"
        >
          <ImageUp size={28} />
          <span className="text-sm font-semibold">
            {decoding ? "Reading barcode..." : "Upload Barcode Image"}
          </span>
        </button>

        <button
          onClick={onOpenScanner}
          className="border-2 border-dashed border-gray-200 rounded-lg py-8 flex flex-col items-center justify-center gap-2 text-blue-900 hover:bg-blue-50/50 transition-colors"
        >
          <ScanBarcode size={28} />
          <span className="text-sm font-semibold">Connect Scanner or Tap to Scan</span>
        </button>
      </div>

      {decodeError && <p className="text-xs text-red-500 mt-2">{decodeError}</p>}

      <input
        type="text"
        value={barcode}
        onChange={(e) => setBarcode(e.target.value)}
        placeholder="Enter barcode manually..."
        className="w-full mt-4 border border-gray-200 bg-gray-50 rounded-md text-sm px-3 py-2.5 placeholder-gray-400"
      />
    </div>
  );
}

function TransactionDateField({ value, onChange }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Transaction Date</p>
        <button
          onClick={() => onChange(getCurrentDateTimeLocal())}
          className="text-[11px] font-semibold text-blue-900 hover:underline"
        >
          Reset to Now
        </button>
      </div>
      <div className="relative">
        <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          type="datetime-local"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5 text-gray-700"
        />
      </div>
    </div>
  );
}

function StockInForm() {
  const [stockType, setStockType] = useState("Import");
  const [quantity, setQuantity] = useState(1);
  const [supplier, setSupplier] = useState("");
  const [barcode, setBarcode] = useState("");
  const [transactionDate, setTransactionDate] = useState(getCurrentDateTimeLocal());
  const [modalStatus, setModalStatus] = useState(null);
  const [showScanner, setShowScanner] = useState(false);

  const handleProcess = () => {
    if (!supplier || !barcode) { setModalStatus("error"); return; }
    setModalStatus("success");
  };
  const handleClearForm = () => {
    setStockType("Import"); setQuantity(1); setSupplier(""); setBarcode("");
    setTransactionDate(getCurrentDateTimeLocal());
  };
  const handleCloseModal = () => {
    const wasSuccess = modalStatus === "success";
    setModalStatus(null);
    if (wasSuccess) handleClearForm();
  };

  return (
    <div className="flex-1 min-w-0 space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase mb-2">Stock In Type</p>
            <div className="flex gap-2">
              <button onClick={() => setStockType("Import")} className={`flex-1 py-2 rounded-md text-sm font-semibold ${stockType === "Import" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Import</button>
              <button onClick={() => setStockType("Return")} className={`flex-1 py-2 rounded-md text-sm font-semibold ${stockType === "Return" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Return</button>
            </div>
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase mb-2">Supplier</p>
            <select value={supplier} onChange={(e) => setSupplier(e.target.value)} className="w-full border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
              <option value="">Select Supplier</option>
              <option value="Global Logistics">Global Logistics</option>
              <option value="Apex Mfg.">Apex Mfg.</option>
              <option value="Zenith Elec.">Zenith Elec.</option>
            </select>
          </div>
        </div>
      </div>

      <ProductScanBlock barcode={barcode} setBarcode={setBarcode} onOpenScanner={() => setShowScanner(true)} />

      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase mb-2">Quantity (Units)</p>
            <div className="flex items-center border border-gray-300 rounded-md overflow-hidden w-full sm:w-40">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-3 py-2 text-gray-500 hover:bg-gray-50"><Minus size={14} /></button>
              <span className="flex-1 text-center text-sm font-semibold">{quantity}</span>
              <button onClick={() => setQuantity((q) => q + 1)} className="px-3 py-2 text-gray-500 hover:bg-gray-50"><Plus size={14} /></button>
            </div>
          </div>
          <TransactionDateField value={transactionDate} onChange={setTransactionDate} />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-end gap-3">
        <button onClick={handleClearForm} className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-md border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-50">
          <RotateCcw size={15} />Clear Form
        </button>
        <button onClick={handleProcess} className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800">
          <CheckCircle2 size={15} />Process Stock In
        </button>
      </div>

      <ResultModal
        status={modalStatus}
        successMessage="The inventory shipment has been recorded successfully in the system."
        errorMessage="Please select a supplier and enter a barcode before processing."
        onClose={handleCloseModal}
      />
      {showScanner && (
        <ScannerModal onScan={(code) => { setBarcode(code); setShowScanner(false); }} onClose={() => setShowScanner(false)} />
      )}
    </div>
  );
}

function StockOutForm() {
  const [outType, setOutType] = useState("Sale");
  const [quantity, setQuantity] = useState(1);
  const [destination, setDestination] = useState("");
  const [barcode, setBarcode] = useState("");
  const [transactionDate, setTransactionDate] = useState(getCurrentDateTimeLocal());
  const [modalStatus, setModalStatus] = useState(null);
  const [showScanner, setShowScanner] = useState(false);

  const handleProcess = () => setModalStatus("success");
  const handleClearForm = () => {
    setOutType("Sale"); setQuantity(1); setDestination(""); setBarcode("");
    setTransactionDate(getCurrentDateTimeLocal());
  };
  const handleCloseModal = () => {
    const wasSuccess = modalStatus === "success";
    setModalStatus(null);
    if (wasSuccess) handleClearForm();
  };

  return (
    <div className="flex-1 min-w-0 space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase mb-2">Stock Out Type</p>
            <div className="flex gap-2">
              <button onClick={() => setOutType("Sale")} className={`flex-1 py-2 rounded-md text-sm font-semibold ${outType === "Sale" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Sale</button>
              <button onClick={() => setOutType("Transfer")} className={`flex-1 py-2 rounded-md text-sm font-semibold ${outType === "Transfer" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Transfer</button>
            </div>
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase mb-2">Destination</p>
            <select value={destination} onChange={(e) => setDestination(e.target.value)} className="w-full border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
              <option value="">Select Destination</option>
              <option value="WH-North (A-12)">WH-North (A-12)</option>
              <option value="WH-South (D-02)">WH-South (D-02)</option>
              <option value="WH-East (G-55)">WH-East (G-55)</option>
              <option value="Customer Delivery">Customer Delivery</option>
            </select>
          </div>
        </div>
      </div>

      <ProductScanBlock barcode={barcode} setBarcode={setBarcode} onOpenScanner={() => setShowScanner(true)} />

      <div className="bg-white rounded-lg border border-gray-200 p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase mb-2">Quantity (Units)</p>
            <div className="flex items-center border border-gray-300 rounded-md overflow-hidden w-full sm:w-40">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-3 py-2 text-gray-500 hover:bg-gray-50"><Minus size={14} /></button>
              <span className="flex-1 text-center text-sm font-semibold">{quantity}</span>
              <button onClick={() => setQuantity((q) => q + 1)} className="px-3 py-2 text-gray-500 hover:bg-gray-50"><Plus size={14} /></button>
            </div>
          </div>
          <TransactionDateField value={transactionDate} onChange={setTransactionDate} />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-end gap-3">
        <button onClick={handleClearForm} className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-md border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-50">
          <RotateCcw size={15} />Clear Form
        </button>
        <button onClick={handleProcess} className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800">
          <CheckCircle2 size={15} />Process Stock Out
        </button>
      </div>

      <ResultModal
        status={modalStatus}
        successMessage="The stock out request has been recorded successfully in the system."
        errorMessage="Please select a destination and enter a barcode before processing."
        onClose={handleCloseModal}
      />
      {showScanner && (
        <ScannerModal onScan={(code) => { setBarcode(code); setShowScanner(false); }} onClose={() => setShowScanner(false)} />
      )}
    </div>
  );
}

function HistoryTable() {
  const [page, setPage] = useState(1);
  const totalPages = 26;
  const totalRecords = 128;
  const pageSize = 5;
  const startRecord = (page - 1) * pageSize + 1;
  const endRecord = Math.min(page * pageSize, totalRecords);

  const historyData = [
    { ref: "PO-2024-8841", branch: "Breanch001", order: "PO-2024-8841", date: "Oct 28, 2023", note: "--", status: "RECEIVED", createdBy: "S. Miller" },
    { ref: "PO-2024-8842", branch: "Breanch001", order: "PO-2024-8841", date: "Nov 02, 2023", note: "--", status: "RECEIVED", createdBy: "A. Chen" },
    { ref: "PO-2024-8843", branch: "Breanch001", order: "PO-2024-8841", date: "Nov 10, 2023", note: "--", status: "RECEIVED", createdBy: "J. Doe" },
    { ref: "PO-2024-8844", branch: "Breanch001", order: "PO-2024-8841", date: "Nov 10, 2023", note: "--", status: "RECEIVED", createdBy: "M. Lopez" },
    { ref: "PO-2024-8845", branch: "Breanch001", order: "PO-2024-8841", date: "Nov 15, 2023", note: "--", status: "DRAFT", createdBy: "A. Chen" },
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[800px]">
          <thead>
            <tr className="text-[11px] text-gray-400 uppercase tracking-wide border-b border-gray-200">
              <th className="text-left font-semibold px-6 py-3">Ref Number</th>
              <th className="text-left font-semibold px-6 py-3">Branch</th>
              <th className="text-left font-semibold px-6 py-3">Order_Number</th>
              <th className="text-left font-semibold px-6 py-3">Received Date</th>
              <th className="text-left font-semibold px-6 py-3">Note</th>
              <th className="text-left font-semibold px-6 py-3">Status</th>
              <th className="text-left font-semibold px-6 py-3">Created By</th>
            </tr>
          </thead>
          <tbody>
            {historyData.map((row, i) => (
              <tr key={i} className="border-b border-gray-100 last:border-0">
                <td className="px-6 py-4 text-blue-900 font-semibold whitespace-nowrap">{row.ref}</td>
                <td className="px-6 py-4 text-gray-600 whitespace-nowrap">{row.branch}</td>
                <td className="px-6 py-4 text-blue-900 font-semibold whitespace-nowrap">{row.order}</td>
                <td className="px-6 py-4 text-gray-600 whitespace-nowrap">{row.date}</td>
                <td className="px-6 py-4 text-gray-400">{row.note}</td>
                <td className="px-6 py-4">
                  <span className={`text-[11px] font-semibold px-2.5 py-1 rounded ${row.status === "RECEIVED" ? "bg-emerald-100 text-emerald-600" : "bg-blue-100 text-blue-600"}`}>
                    {row.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-600 whitespace-nowrap">{row.createdBy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between px-6 py-3 bg-blue-50/50 border-t border-gray-200">
        <p className="text-xs text-gray-500">Showing {startRecord}-{endRecord} of {totalRecords} history</p>
        <div className="flex items-center gap-1">
          <button onClick={() => setPage(1)} disabled={page === 1} className="p-1.5 rounded text-gray-400 hover:bg-gray-100 disabled:opacity-40"><ChevronsLeft size={16} /></button>
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded text-gray-400 hover:bg-gray-100 disabled:opacity-40"><ChevronLeft size={16} /></button>
          {[1, 2, 3].map((num) => (
            <button key={num} onClick={() => setPage(num)} className={`w-7 h-7 rounded text-xs font-semibold ${page === num ? "bg-blue-900 text-white" : "text-gray-600 hover:bg-gray-100"}`}>{num}</button>
          ))}
          <span className="text-gray-400 text-xs px-1">...</span>
          <button onClick={() => setPage(totalPages)} className={`w-7 h-7 rounded text-xs font-semibold ${page === totalPages ? "bg-blue-900 text-white" : "text-gray-600 hover:bg-gray-100"}`}>{totalPages}</button>
          <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-1.5 rounded text-gray-400 hover:bg-gray-100 disabled:opacity-40"><ChevronRight size={16} /></button>
          <button onClick={() => setPage(totalPages)} disabled={page === totalPages} className="p-1.5 rounded text-gray-400 hover:bg-gray-100 disabled:opacity-40"><ChevronsRight size={16} /></button>
        </div>
      </div>
    </div>
  );
}

export default function StockControl() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "in";
  const [activeTab, setActiveTab] = useState(initialTab);

  return (
    <>
      <StockTabs active={activeTab} onChange={setActiveTab} />

      <div>
        <h2 className="text-xl font-bold text-gray-900">
          Stock Control{" "}
          <span className={activeTab === "out" ? "text-red-500" : activeTab === "history" ? "text-yellow-500" : "text-emerald-500"}>
            {activeTab === "in" ? "Stock In" : activeTab === "out" ? "Stock Out" : "History"}
          </span>
        </h2>
        <p className="text-sm text-gray-500">
          {activeTab === "history" ? "Full log of stock in and stock out transactions." : "Process new inventory arrivals. Ensure all fields are verified."}
        </p>
      </div>

      {activeTab === "in" && (
        <div className="flex flex-col lg:flex-row gap-6">
          <StockInForm />
          <RecentTransactions />
        </div>
      )}
      {activeTab === "out" && (
        <div className="flex flex-col lg:flex-row gap-6">
          <StockOutForm />
          <RecentTransactions />
        </div>
      )}
      {activeTab === "history" && <HistoryTable />}
    </>
  );
}