import React, { useState } from "react";
import { X, Plus, Download, Search } from "lucide-react";

const initialOrders = [
  { po: "PO-2024-8841", supplier: "Global Logistics Corp", orderDate: "Oct 24, 2023", total: "$12,450.00", status: "RECEIVED" },
  { po: "PO-2024-8842", supplier: "Precision Tools Inc.", orderDate: "Oct 25, 2023", total: "$4,820.50", status: "APPROVED" },
  { po: "PO-2024-8843", supplier: "Silicon Valley Parts", orderDate: "Oct 26, 2023", total: "$22,100.00", status: "PENDING" },
];

const initialSuppliers = [
  { id: "SUP-88210", company: "Global Logistics Inc.", contact: "Elena Wagner", email: "e.wagner@global-log.de", category: "Freight", status: "ACTIVE" },
  { id: "SUP-88211", company: "Precision Parts Co.", contact: "Kenji Sato", email: "kenji@precision.jp", category: "Hardware", status: "ACTIVE" },
];

function POModal({ po, onClose, onSave }) {
  const isEdit = !!po;
  const [supplier, setSupplier] = useState(po?.supplier || "");
  const [status, setStatus] = useState(po?.status || "Draft");

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-5 right-5 text-gray-400 hover:text-gray-600"><X size={20} /></button>
        <h3 className="text-lg font-bold text-gray-900">{isEdit ? "Update Purchase Order" : "Create Purchase Order"}</h3>
        <div className="mt-5 space-y-4">
          <div>
            <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Supplier</label>
            <select value={supplier} onChange={(e) => setSupplier(e.target.value)} className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
              <option value="">Select Supplier</option>
              <option>Global Logistics Corp</option><option>Precision Tools Inc.</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
              <option>Draft</option><option>Pending</option><option>Approved</option><option>Received</option>
            </select>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-5 py-2.5 rounded-md border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
          <button onClick={() => { onSave({ supplier, status }); onClose(); }} className="px-5 py-2.5 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800">
            {isEdit ? "Update PO" : "Save PO"}
          </button>
        </div>
      </div>
    </div>
  );
}

function SupplierModal({ supplier, onClose, onSave }) {
  const isEdit = !!supplier;
  const [company, setCompany] = useState(supplier?.company || "");
  const [contact, setContact] = useState(supplier?.contact || "");
  const [email, setEmail] = useState(supplier?.email || "");
  const [category, setCategory] = useState(supplier?.category || "");

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-5 right-5 text-gray-400 hover:text-gray-600"><X size={20} /></button>
        <h3 className="text-lg font-bold text-gray-900">{isEdit ? "Update Supplier" : "Add Supplier"}</h3>
        <div className="mt-5 space-y-4">
          <div>
            <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Company Name</label>
            <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5" />
          </div>
          <div>
            <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Contact Person</label>
            <input type="text" value={contact} onChange={(e) => setContact(e.target.value)} className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5" />
          </div>
          <div>
            <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5" />
          </div>
          <div>
            <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
              <option value="">Select Category</option><option>Freight</option><option>Hardware</option>
            </select>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-5 py-2.5 rounded-md border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
          <button onClick={() => { onSave({ company, contact, email, category }); onClose(); }} className="px-5 py-2.5 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800">
            {isEdit ? "Save Changes" : "Save Supplier"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PurchasingManagement() {
  const [activeTab, setActiveTab] = useState("orders");
  const [orders] = useState(initialOrders);
  const [suppliers] = useState(initialSuppliers);
  const [poModal, setPoModal] = useState(null);
  const [supplierModal, setSupplierModal] = useState(null);

  const statusStyles = {
    RECEIVED: "bg-emerald-100 text-emerald-600",
    APPROVED: "bg-blue-100 text-blue-600",
    PENDING: "bg-amber-100 text-amber-600",
  };

  return (
    <>
      <div>
        <h2 className="text-xl font-bold text-gray-900">Purchasing Management</h2>
        <p className="text-sm text-gray-500">Manage purchase orders and supplier relationships.</p>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={() => setActiveTab("orders")} className={`px-4 py-2 rounded-md text-sm font-semibold ${activeTab === "orders" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Purchase Orders</button>
        <button onClick={() => setActiveTab("suppliers")} className={`px-4 py-2 rounded-md text-sm font-semibold ${activeTab === "suppliers" ? "bg-blue-900 text-white" : "border border-gray-300 text-gray-600"}`}>Supplier Management</button>
      </div>

      {activeTab === "orders" && (
        <div className="space-y-6">
          <div className="flex justify-end gap-3">
            <button className="flex items-center gap-2 border border-gray-300 text-gray-600 text-sm font-semibold px-4 py-2.5 rounded-md hover:bg-gray-50">
              <Download size={15} />Export PDF
            </button>
            <button onClick={() => setPoModal("create")} className="flex items-center gap-2 bg-blue-900 text-white text-sm font-semibold px-4 py-2.5 rounded-md hover:bg-blue-800">
              <Plus size={15} />Create PO
            </button>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm min-w-[700px]">
              <thead>
                <tr className="text-[11px] text-gray-400 uppercase tracking-wide border-b border-gray-200">
                  <th className="text-left font-semibold px-5 py-3">PO Number</th>
                  <th className="text-left font-semibold px-5 py-3">Supplier</th>
                  <th className="text-left font-semibold px-5 py-3">Order Date</th>
                  <th className="text-left font-semibold px-5 py-3">Total</th>
                  <th className="text-left font-semibold px-5 py-3">Status</th>
                  <th className="text-left font-semibold px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.po} className="border-b border-gray-100 last:border-0">
                    <td className="px-5 py-3 text-blue-900 font-semibold whitespace-nowrap">{o.po}</td>
                    <td className="px-5 py-3 text-gray-700 whitespace-nowrap">{o.supplier}</td>
                    <td className="px-5 py-3 text-gray-500 whitespace-nowrap">{o.orderDate}</td>
                    <td className="px-5 py-3 text-gray-700 font-semibold whitespace-nowrap">{o.total}</td>
                    <td className="px-5 py-3"><span className={`text-[11px] font-semibold px-2 py-1 rounded ${statusStyles[o.status]}`}>{o.status}</span></td>
                    <td className="px-5 py-3"><button onClick={() => setPoModal(o)} className="text-xs font-semibold text-blue-900 hover:underline">View / Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "suppliers" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" placeholder="Search suppliers..." className="border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5 w-64" />
            </div>
            <button onClick={() => setSupplierModal("create")} className="flex items-center gap-2 bg-blue-900 text-white text-sm font-semibold px-4 py-2.5 rounded-md hover:bg-blue-800">
              <Plus size={15} />Add Supplier
            </button>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm min-w-[700px]">
              <thead>
                <tr className="text-[11px] text-gray-400 uppercase tracking-wide border-b border-gray-200">
                  <th className="text-left font-semibold px-5 py-3">Supplier ID</th>
                  <th className="text-left font-semibold px-5 py-3">Company</th>
                  <th className="text-left font-semibold px-5 py-3">Contact</th>
                  <th className="text-left font-semibold px-5 py-3">Category</th>
                  <th className="text-left font-semibold px-5 py-3">Status</th>
                  <th className="text-left font-semibold px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr key={s.id} className="border-b border-gray-100 last:border-0">
                    <td className="px-5 py-3 text-blue-900 font-semibold whitespace-nowrap">{s.id}</td>
                    <td className="px-5 py-3 font-semibold text-gray-800">{s.company}</td>
                    <td className="px-5 py-3"><span className="text-gray-700">{s.contact}</span><br /><span className="text-xs text-gray-400">{s.email}</span></td>
                    <td className="px-5 py-3"><span className="text-[11px] font-semibold bg-gray-100 text-gray-600 px-2 py-1 rounded">{s.category}</span></td>
                    <td className="px-5 py-3"><span className="text-[11px] font-semibold px-2 py-1 rounded bg-emerald-100 text-emerald-600">{s.status}</span></td>
                    <td className="px-5 py-3"><button onClick={() => setSupplierModal(s)} className="text-xs font-semibold text-blue-900 hover:underline">Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {poModal && <POModal po={poModal === "create" ? null : poModal} onClose={() => setPoModal(null)} onSave={(d) => console.log("Saved PO:", d)} />}
      {supplierModal && <SupplierModal supplier={supplierModal === "create" ? null : supplierModal} onClose={() => setSupplierModal(null)} onSave={(d) => console.log("Saved supplier:", d)} />}
    </>
  );
}