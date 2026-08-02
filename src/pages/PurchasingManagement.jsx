import React, { useState } from "react";
import { Plus, Download, Pencil, Trash2, Eye, X } from "lucide-react";
import {
  PageHeader, Card, Badge, Button, TabGroup, DataTable, Modal,
  FormField, ResultModal, FilterBar, DeleteConfirmModal, inputClass,
} from "../components/ui";

const PRODUCT_SUGGESTIONS = [
  "AX-900 High-Capacity Servo Motor",
  "Precision Ball Bearing Kit - Grade 5",
  "Industrial Router X10",
  "Fiber Optic Coil 500m",
  "Titanium Alloy Rod 10mm",
];

/* ---------- Mock data (replace with API calls) ---------- */
const initialOrders = [
  { po: "PO-2024-8841", supplier: "Global Logistics Corp", orderDate: "Oct 24, 2023", deliveryDate: "Oct 28, 2023", total: "$12,450.00", status: "RECEIVED", items: [{ product: "Industrial Router X10", qty: 10, price: 1245 }] },
  { po: "PO-2024-8842", supplier: "Precision Tools Inc.", orderDate: "Oct 25, 2023", deliveryDate: "Nov 02, 2023", total: "$4,820.50", status: "APPROVED", items: [{ product: "Precision Ball Bearing Kit - Grade 5", qty: 20, price: 241 }] },
  { po: "PO-2024-8843", supplier: "Silicon Valley Parts", orderDate: "Oct 26, 2023", deliveryDate: "Nov 10, 2023", total: "$22,100.00", status: "PENDING", items: [] },
  { po: "PO-2024-8844", supplier: "Nippon Steel", orderDate: "Oct 26, 2023", deliveryDate: "--", total: "$850.00", status: "CANCELLED", items: [] },
];

const initialSuppliers = [
  { id: "SUP-88210", company: "Global Logistics Inc.", contact: "Elena Wagner", email: "e.wagner@global-log.de", category: "Freight", status: "ACTIVE", date: "Jan 12, 2024" },
  { id: "SUP-88211", company: "Precision Parts Co.", contact: "Kenji Sato", email: "kenji@precision.jp", category: "Hardware", status: "ACTIVE", date: "Feb 05, 2024" },
  { id: "SUP-88212", company: "North Star Packaging", contact: "Sarah Miller", email: "s.miller@nstarpack.com", category: "Consumables", status: "INACTIVE", date: "Nov 22, 2023" },
];

const STATUS_TONE = { RECEIVED: "success", APPROVED: "info", PENDING: "warning", CANCELLED: "danger", DRAFT: "neutral" };

/* ---------- Module tabs ---------- */
function PurchasingTabs({ active, onChange }) {
  const tabs = [{ key: "orders", label: "Purchase Orders" }, { key: "suppliers", label: "Supplier Management" }];
  return <TabGroup tabs={tabs} active={active} onChange={onChange} />;
}

/* ============================================================
   TAB 1 — Purchase Orders  → API: /api/purchase-orders
   ============================================================ */
function POModal({ po, readOnly, onClose, onSave }) {
  const isEdit = !!po;
  const [poNumber] = useState(po?.po || "PO-XXXX");
  const [status, setStatus] = useState(po?.status || "Draft");
  const [supplier, setSupplier] = useState(po?.supplier || "");
  const [poDate, setPoDate] = useState(po?.orderDate || "");
  const [expectedDelivery, setExpectedDelivery] = useState(po?.deliveryDate || "");
  const [items, setItems] = useState(po?.items?.length ? po.items : [{ product: "", qty: 1, price: 0 }]);
  const [modalStatus, setModalStatus] = useState(null);

  const updateItem = (i, field, value) => setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, [field]: value } : it)));
  const addItem = () => setItems((prev) => [...prev, { product: "", qty: 1, price: 0 }]);
  const removeItem = (i) => setItems((prev) => prev.filter((_, idx) => idx !== i));

  const total = items.reduce((sum, i) => sum + i.qty * i.price, 0);

  const handleSave = () => {
    const hasValidProduct = items.some((i) => i.product.trim() !== "");
    if (!supplier || !hasValidProduct) return setModalStatus("error");
    onSave({
      po: po?.po || `PO-2024-${Math.floor(Math.random() * 9000 + 1000)}`,
      supplier, orderDate: poDate || "--", deliveryDate: expectedDelivery || "--",
      total: `$${total.toFixed(2)}`, status: status.toUpperCase(), items,
    }); // TODO: POST /api/purchase-orders or PUT /api/purchase-orders/:po
    setModalStatus("success");
  };

  return (
    <>
      <Modal
        title={readOnly ? "Purchase Order Details" : isEdit ? "Update Purchase Order" : "Create Purchase Order"}
        subtitle={readOnly ? poNumber : "Generate a formal procurement request for your suppliers."}
        maxWidth="max-w-2xl"
        onClose={onClose}
        footer={
          readOnly
            ? <Button className="w-full" onClick={onClose}>Close</Button>
            : <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={handleSave}>{isEdit ? "Update PO" : "Save PO"}</Button></>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="PO Number"><input type="text" value={poNumber} disabled className={`${inputClass} bg-gray-50 text-gray-400`} /></FormField>
            <FormField label="Status">
              {readOnly ? <Badge tone={STATUS_TONE[status.toUpperCase()]}>{status}</Badge> : (
                <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputClass} text-gray-600`}>
                  <option>Draft</option><option>Pending</option><option>Approved</option><option>Shipped</option><option>Received</option><option>Cancelled</option>
                </select>
              )}
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Supplier">
              {readOnly ? <p className="text-sm text-gray-700">{supplier}</p> : (
                <select value={supplier} onChange={(e) => setSupplier(e.target.value)} className={`${inputClass} text-gray-600`}>
                  <option value="">Select Supplier</option>
                  <option>Global Logistics Corp</option><option>Precision Tools Inc.</option><option>Silicon Valley Parts</option>
                </select>
              )}
            </FormField>
            <FormField label="PO Date">
              {readOnly ? <p className="text-sm text-gray-700">{poDate}</p> : <input type="date" value={poDate} onChange={(e) => setPoDate(e.target.value)} className={inputClass} />}
            </FormField>
          </div>

          <FormField label="Expected Delivery">
            {readOnly ? <p className="text-sm text-gray-700">{expectedDelivery}</p> : <input type="date" value={expectedDelivery} onChange={(e) => setExpectedDelivery(e.target.value)} className={`${inputClass} w-full sm:w-1/2`} />}
          </FormField>

          <FormField label="Line Items">
            {!readOnly && (
              <datalist id="product-suggestions">
                {PRODUCT_SUGGESTIONS.map((p) => <option key={p} value={p} />)}
              </datalist>
            )}
            <div className="space-y-2">
              {items.map((item, i) => (
                <div key={i} className="grid grid-cols-[1fr_60px_90px_90px_28px] gap-2 items-center border border-gray-200 rounded-md p-2">
                  {readOnly ? <span className="text-sm text-gray-700">{item.product}</span> : (
                    <input type="text" list="product-suggestions" value={item.product} onChange={(e) => updateItem(i, "product", e.target.value)} placeholder="Product name or SKU" className="text-sm border border-gray-300 rounded-md px-2 py-1.5 w-full" />
                  )}
                  {readOnly ? <span className="text-sm text-center">{item.qty}</span> : (
                    <input type="number" min={1} value={item.qty} onChange={(e) => updateItem(i, "qty", Number(e.target.value))} className="text-sm border border-gray-300 rounded-md px-2 py-1.5 text-center w-full" />
                  )}
                  {readOnly ? <span className="text-sm text-center">${item.price}</span> : (
                    <input type="number" min={0} step="0.01" value={item.price} onChange={(e) => updateItem(i, "price", Number(e.target.value))} className="text-sm border border-gray-300 rounded-md px-2 py-1.5 text-center w-full" />
                  )}
                  <span className="text-sm font-semibold text-gray-700 text-center">${(item.qty * item.price).toFixed(2)}</span>
                  {!readOnly && items.length > 1 && (
                    <button onClick={() => removeItem(i)} className="text-gray-400 hover:text-red-500 flex justify-center"><X size={14} /></button>
                  )}
                </div>
              ))}
            </div>
            {!readOnly && (
              <button onClick={addItem} className="flex items-center gap-1 text-xs font-semibold text-blue-900 hover:underline mt-2">
                <Plus size={13} />Add Item
              </button>
            )}
          </FormField>

          <div className="bg-gray-50 rounded-md p-4 flex justify-between text-sm font-bold text-gray-900">
            <span>Grand Total</span><span>${total.toFixed(2)}</span>
          </div>
        </div>
      </Modal>
      {!readOnly && (
        <ResultModal status={modalStatus} title="Purchase Order Saved" successMessage="Saved successfully." errorMessage="Select a supplier and enter at least one product." onClose={() => { setModalStatus(null); if (modalStatus === "success") onClose(); }} />
      )}
    </>
  );
}

function OrdersTab() {
  const [orders, setOrders] = useState(initialOrders); // TODO: fetch GET /api/purchase-orders
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [modal, setModal] = useState(null); // null | "create" | { mode: "edit"|"view", po }
  const [deletePo, setDeletePo] = useState(null);

  const filtered = orders.filter((o) =>
    (o.po.toLowerCase().includes(search.toLowerCase()) || o.supplier.toLowerCase().includes(search.toLowerCase())) && (!status || o.status === status)
  );

  const handleSave = (data) => setOrders((prev) => {
    const current = modal !== "create" && modal.mode === "edit" ? modal.po : null;
    const exists = current && prev.some((o) => o.po === current.po);
    return exists ? prev.map((o) => (o.po === current.po ? data : o)) : [data, ...prev];
  });

  const columns = [
    { key: "po", label: "PO Number", render: (o) => <span className="text-blue-900 font-semibold whitespace-nowrap">{o.po}</span> },
    { key: "supplier", label: "Supplier" },
    { key: "orderDate", label: "Order Date" },
    { key: "total", label: "Total", render: (o) => <span className="font-semibold text-gray-800">{o.total}</span> },
    { key: "status", label: "Status", render: (o) => <Badge tone={STATUS_TONE[o.status] || "neutral"}>{o.status}</Badge> },
    { key: "actions", label: "Actions", render: (o) => (
      <div className="flex items-center gap-3">
        <button onClick={() => setModal({ mode: "view", po: o })} className="text-gray-500 hover:text-gray-700" title="View"><Eye size={15} /></button>
        <button onClick={() => setModal({ mode: "edit", po: o })} className="text-blue-900 hover:text-blue-700" title="Edit"><Pencil size={15} /></button>
        <button onClick={() => setDeletePo(o)} className="text-red-500 hover:text-red-600" title="Delete"><Trash2 size={15} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-lg font-bold text-gray-900">Purchase Order Management</h3>
        <div className="flex items-center gap-3">
          <Button variant="secondary" icon={Download}>Export PDF</Button>
          <Button icon={Plus} onClick={() => setModal("create")}>Create PO</Button>
        </div>
      </div>

      <FilterBar search={search} setSearch={setSearch} searchPlaceholder="Search PO number or supplier..." filters={[
        { label: "All Statuses", value: status, onChange: setStatus, options: ["DRAFT", "PENDING", "APPROVED", "RECEIVED", "CANCELLED"] },
      ]} />

      <DataTable columns={columns} rows={filtered} rowKey="po" emptyText="No purchase orders match your filters." footer={<p className="text-xs text-gray-500">Showing {filtered.length} of {orders.length} purchase orders</p>} />

      {modal && (
        <POModal po={modal === "create" ? null : modal.po} readOnly={modal !== "create" && modal.mode === "view"} onClose={() => setModal(null)} onSave={handleSave} />
      )}
      {deletePo && <DeleteConfirmModal title="Delete PO" name={deletePo.po} onClose={() => setDeletePo(null)} onConfirm={() => setOrders((prev) => prev.filter((o) => o.po !== deletePo.po))} />}
    </div>
  );
}

/* ============================================================
   TAB 2 — Supplier Management  → API: /api/suppliers
   ============================================================ */
function SupplierModal({ supplier, readOnly, onClose, onSave }) {
  const isEdit = !!supplier;
  const [company, setCompany] = useState(supplier?.company || "");
  const [contact, setContact] = useState(supplier?.contact || "");
  const [email, setEmail] = useState(supplier?.email || "");
  const [category, setCategory] = useState(supplier?.category || "");
  const [address, setAddress] = useState(supplier?.address || "");
  const [modalStatus, setModalStatus] = useState(null);

  const handleSave = () => {
    if (!company.trim()) return setModalStatus("error");
    onSave({
      id: supplier?.id || `SUP-${Math.floor(Math.random() * 90000 + 10000)}`,
      company, contact, email, category, address,
      status: supplier?.status || "ACTIVE",
      date: supplier?.date || new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
    }); // TODO: POST /api/suppliers or PUT /api/suppliers/:id
    setModalStatus("success");
  };

  return (
    <>
      <Modal
        title={readOnly ? "Supplier Details" : isEdit ? "Update Supplier" : "Add Supplier"}
        subtitle={readOnly ? supplier.id : "Manage and monitor global supply chain partners."}
        onClose={onClose}
        footer={
          readOnly
            ? <Button className="w-full" onClick={onClose}>Close</Button>
            : <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={handleSave}>{isEdit ? "Save Changes" : "Save Supplier"}</Button></>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Company Name">
              {readOnly ? <p className="text-sm font-semibold text-gray-800">{company}</p> : <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} className={inputClass} />}
            </FormField>
            <FormField label="Contact Person">
              {readOnly ? <p className="text-sm text-gray-700">{contact}</p> : <input type="text" value={contact} onChange={(e) => setContact(e.target.value)} className={inputClass} />}
            </FormField>
          </div>
          <FormField label="Email Address">
            {readOnly ? <p className="text-sm text-gray-700">{email}</p> : <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />}
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Category">
              {readOnly ? <Badge tone="neutral">{category}</Badge> : (
                <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${inputClass} text-gray-600`}>
                  <option value="">Select Category</option>
                  <option>Freight</option><option>Hardware</option><option>Consumables</option><option>Raw Materials</option>
                </select>
              )}
            </FormField>
            <FormField label="Headquarters Address">
              {readOnly ? <p className="text-sm text-gray-700">{address || "--"}</p> : <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, City, State, Zip" className={inputClass} />}
            </FormField>
          </div>
        </div>
      </Modal>
      {!readOnly && (
        <ResultModal status={modalStatus} title="Supplier Saved" successMessage="Saved successfully." errorMessage="Enter a company name before saving." onClose={() => { setModalStatus(null); if (modalStatus === "success") onClose(); }} />
      )}
    </>
  );
}

function SuppliersTab() {
  const [suppliers, setSuppliers] = useState(initialSuppliers); // TODO: fetch GET /api/suppliers
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [modal, setModal] = useState(null); // null | "create" | { mode: "edit"|"view", supplier }
  const [deleteSupplier, setDeleteSupplier] = useState(null);

  const filtered = suppliers.filter((s) => s.company.toLowerCase().includes(search.toLowerCase()) && (!status || s.status === status));

  const handleSave = (data) => setSuppliers((prev) => {
    const current = modal !== "create" && modal.mode === "edit" ? modal.supplier : null;
    const exists = current && prev.some((s) => s.id === current.id);
    return exists ? prev.map((s) => (s.id === current.id ? data : s)) : [data, ...prev];
  });

  const columns = [
    { key: "id", label: "Supplier ID", render: (s) => <span className="text-blue-900 font-semibold whitespace-nowrap">{s.id}</span> },
    { key: "company", label: "Company Name", render: (s) => <span className="font-semibold text-gray-800">{s.company}</span> },
    { key: "contact", label: "Contact", render: (s) => <div><span className="text-gray-700">{s.contact}</span><br /><span className="text-xs text-gray-400">{s.email}</span></div> },
    { key: "category", label: "Category", render: (s) => <Badge tone="neutral">{s.category}</Badge> },
    { key: "status", label: "Status", render: (s) => <Badge tone={s.status === "ACTIVE" ? "success" : "danger"}>{s.status}</Badge> },
    { key: "actions", label: "Actions", render: (s) => (
      <div className="flex items-center gap-3">
        <button onClick={() => setModal({ mode: "view", supplier: s })} className="text-gray-500 hover:text-gray-700" title="View"><Eye size={15} /></button>
        <button onClick={() => setModal({ mode: "edit", supplier: s })} className="text-blue-900 hover:text-blue-700" title="Edit"><Pencil size={15} /></button>
        <button onClick={() => setDeleteSupplier(s)} className="text-red-500 hover:text-red-600" title="Delete"><Trash2 size={15} /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-lg font-bold text-gray-900">Supplier Management</h3>
        <Button icon={Plus} onClick={() => setModal("create")}>Add Supplier</Button>
      </div>

      <FilterBar search={search} setSearch={setSearch} searchPlaceholder="Search suppliers..." filters={[
        { label: "All Partners", value: status, onChange: setStatus, options: ["ACTIVE", "INACTIVE"] },
      ]} />

      <DataTable columns={columns} rows={filtered} rowKey="id" emptyText="No suppliers match your filters." footer={<p className="text-xs text-gray-500">Showing {filtered.length} of {suppliers.length} suppliers</p>} />

      {modal && (
        <SupplierModal supplier={modal === "create" ? null : modal.supplier} readOnly={modal !== "create" && modal.mode === "view"} onClose={() => setModal(null)} onSave={handleSave} />
      )}
      {deleteSupplier && <DeleteConfirmModal title="Delete Supplier" name={deleteSupplier.company} onClose={() => setDeleteSupplier(null)} onConfirm={() => setSuppliers((prev) => prev.filter((s) => s.id !== deleteSupplier.id))} />}
    </div>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function PurchasingManagement() {
  const [activeTab, setActiveTab] = useState("orders");
  return (
    <>
      <PageHeader title="Purchasing Management" subtitle="Manage purchase orders and supplier relationships." />
      <PurchasingTabs active={activeTab} onChange={setActiveTab} />
      {activeTab === "orders" && <OrdersTab />}
      {activeTab === "suppliers" && <SuppliersTab />}
    </>
  );
}