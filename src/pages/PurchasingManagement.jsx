import React, { useState } from "react";
import { Plus, Search, Download, Pencil, Trash2, X, AlertTriangle } from "lucide-react";
import { PageHeader, Card, Badge, Button, TabGroup, DataTable, Modal, FormField, ResultModal, inputClass } from "../components/ui";

const PRODUCT_SUGGESTIONS = [
  "AX-900 High-Capacity Servo Motor",
  "Precision Ball Bearing Kit - Grade 5",
  "Industrial Router X10",
  "Fiber Optic Coil 500m",
  "Titanium Alloy Rod 10mm",
  "Circuit Board Assembly Rev C",
];

const initialOrders = [
  { po: "PO-2024-8841", supplier: "Global Logistics Corp", orderDate: "Oct 24, 2023", deliveryDate: "Oct 28, 2023", total: "$12,450.00", status: "RECEIVED" },
  { po: "PO-2024-8842", supplier: "Precision Tools Inc.", orderDate: "Oct 25, 2023", deliveryDate: "Nov 02, 2023", total: "$4,820.50", status: "APPROVED" },
  { po: "PO-2024-8843", supplier: "Silicon Valley Parts", orderDate: "Oct 26, 2023", deliveryDate: "Nov 10, 2023", total: "$22,100.00", status: "PENDING" },
  { po: "PO-2024-8844", supplier: "Nippon Steel", orderDate: "Oct 26, 2023", deliveryDate: "--", total: "$850.00", status: "CANCELLED" },
];

const initialSuppliers = [
  { id: "SUP-88210", company: "Global Logistics Inc.", contact: "Elena Wagner", email: "e.wagner@global-log.de", category: "Freight", status: "ACTIVE", date: "Jan 12, 2024" },
  { id: "SUP-88211", company: "Precision Parts Co.", contact: "Kenji Sato", email: "kenji@precision.jp", category: "Hardware", status: "ACTIVE", date: "Feb 05, 2024" },
  { id: "SUP-88212", company: "North Star Packaging", contact: "Sarah Miller", email: "s.miller@nstarpack.com", category: "Consumables", status: "INACTIVE", date: "Nov 22, 2023" },
];

const STATUS_TONE = {
  RECEIVED: "success",
  APPROVED: "info",
  PENDING: "warning",
  CANCELLED: "danger",
  DRAFT: "neutral",
};

function getPurchaseOrderDetail(orders = [], poNumber = "") {
  const targetPo = String(poNumber || "").trim().toLowerCase();
  return orders.find((order) => String(order?.po || "").trim().toLowerCase() === targetPo) || null;
}

function updateOrderStatus(orders = [], poNumber = "", newStatus = "") {
  const targetPo = String(poNumber || "").trim().toLowerCase();
  const normalizedStatus = String(newStatus || "").trim().toUpperCase();

  return orders.map((order) => {
    if (String(order?.po || "").trim().toLowerCase() === targetPo) {
      return { ...order, status: normalizedStatus };
    }
    return order;
  });
}

/* ---------- Module tabs ---------- */
function PurchasingTabs({ active, onChange }) {
  const tabs = [
    { key: "orders", label: "Purchase Orders" },
    { key: "suppliers", label: "Supplier Management" },
  ];
  return <TabGroup tabs={tabs} active={active} onChange={onChange} />;
}

/* ============================================================
   PURCHASE ORDER — Create/Update modal
   ============================================================ */
function POModal({ po, onClose, onSave }) {
  const isEdit = !!po;
  const [poNumber] = useState(po?.po || "PO-XXXX");
  const [status, setStatus] = useState(po?.status || "Draft");
  const [supplier, setSupplier] = useState(po?.supplier || "");
  const [poDate, setPoDate] = useState("");
  const [expectedDelivery, setExpectedDelivery] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("Net 30");
  const [notes, setNotes] = useState("");
  const [shipping, setShipping] = useState(0);
  const [items, setItems] = useState([{ product: "", qty: 1, price: 0 }]);
  const [modalStatus, setModalStatus] = useState(null);

  const updateItem = (i, field, value) =>
    setItems((prev) => prev.map((item, idx) => (idx === i ? { ...item, [field]: value } : item)));
  const addItem = () => setItems((prev) => [...prev, { product: "", qty: 1, price: 0 }]);
  const removeItem = (i) => setItems((prev) => prev.filter((_, idx) => idx !== i));

  const subtotal = items.reduce((sum, i) => sum + i.qty * i.price, 0);
  const grandTotal = subtotal + Number(shipping || 0);

  const handleSave = () => {
    const hasValidProduct = items.some((i) => i.product.trim() !== "");
    if (!supplier || !hasValidProduct) {
      setModalStatus("error");
      return;
    }
    onSave({
      po: poNumber === "PO-XXXX" ? `PO-2024-${Math.floor(Math.random() * 9000 + 1000)}` : poNumber,
      supplier, orderDate: poDate || "--", deliveryDate: expectedDelivery || "--",
      total: `$${grandTotal.toFixed(2)}`, status: status.toUpperCase(),
    });
    setModalStatus("success");
  };

  const handleCloseResult = () => {
    const wasSuccess = modalStatus === "success";
    setModalStatus(null);
    if (wasSuccess) onClose();
  };

  return (
    <>
      <Modal
        title={isEdit ? "Update Purchase Order" : "Create Purchase Order"}
        subtitle={isEdit ? `Modify order details and line items for ${po.po}.` : "Generate a formal procurement request for your suppliers."}
        onClose={onClose}
        maxWidth="max-w-2xl"
        footer={
          <>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave}>{isEdit ? "Update PO" : "Save PO"}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="PO Number">
              <input type="text" value={poNumber} disabled className={`${inputClass} bg-gray-50 text-gray-400`} />
            </FormField>
            <FormField label="Status">
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputClass} text-gray-600`}>
                <option>Draft</option><option>Pending</option><option>Approved</option><option>Shipped</option><option>Received</option><option>Cancelled</option>
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Supplier">
              <select value={supplier} onChange={(e) => setSupplier(e.target.value)} className={`${inputClass} text-gray-600`}>
                <option value="">Select Supplier</option>
                <option>Global Logistics Corp</option><option>Precision Tools Inc.</option><option>Silicon Valley Parts</option>
              </select>
            </FormField>
            <FormField label="PO Date">
              <input type="date" value={poDate} onChange={(e) => setPoDate(e.target.value)} className={inputClass} />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Expected Delivery">
              <input type="date" value={expectedDelivery} onChange={(e) => setExpectedDelivery(e.target.value)} className={inputClass} />
            </FormField>
            <FormField label="Payment Terms">
              <select value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} className={`${inputClass} text-gray-600`}>
                <option>Net 30</option><option>Net 60</option><option>Due on Receipt</option>
              </select>
            </FormField>
          </div>

          <FormField label="Line Items">
            <datalist id="product-suggestions">
              {PRODUCT_SUGGESTIONS.map((p) => <option key={p} value={p} />)}
            </datalist>
            <div className="space-y-2">
              {items.map((item, i) => (
                <div key={i} className="grid grid-cols-[1fr_60px_90px_90px_28px] gap-2 items-center border border-gray-200 rounded-md p-2">
                  <input
                    type="text" list="product-suggestions" value={item.product}
                    onChange={(e) => updateItem(i, "product", e.target.value)}
                    placeholder="Product name or SKU"
                    className="text-sm border border-gray-300 rounded-md px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 w-full"
                  />
                  <input
                    type="number" min={1} value={item.qty}
                    onChange={(e) => updateItem(i, "qty", Number(e.target.value))}
                    className="text-sm border border-gray-300 rounded-md px-2 py-1.5 text-center focus:outline-none focus:ring-1 focus:ring-blue-500 w-full"
                  />
                  <input
                    type="number" min={0} step="0.01" value={item.price}
                    onChange={(e) => updateItem(i, "price", Number(e.target.value))}
                    className="text-sm border border-gray-300 rounded-md px-2 py-1.5 text-center focus:outline-none focus:ring-1 focus:ring-blue-500 w-full"
                  />
                  <span className="text-sm font-semibold text-gray-700 text-center">${(item.qty * item.price).toFixed(2)}</span>
                  {items.length > 1 && (
                    <button onClick={() => removeItem(i)} className="text-gray-400 hover:text-red-500 flex justify-center"><X size={14} /></button>
                  )}
                </div>
              ))}
            </div>
            <button onClick={addItem} className="flex items-center gap-1 text-xs font-semibold text-blue-900 hover:underline mt-2">
              <Plus size={13} />Add Item
            </button>
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Notes / Remarks">
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={`${inputClass} resize-none`} />
            </FormField>
            <div className="bg-gray-50 rounded-md p-4 space-y-2 h-fit">
              <div className="flex justify-between text-sm text-gray-500"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between items-center text-sm text-gray-500">
                <span>Shipping (Est.)</span>
                <input type="number" value={shipping} onChange={(e) => setShipping(e.target.value)} className="w-20 border border-gray-300 rounded-md text-sm px-2 py-1 text-right" />
              </div>
              <div className="flex justify-between text-sm font-bold text-gray-900 pt-2 border-t border-gray-200">
                <span>Grand Total</span><span>${grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      <ResultModal
        status={modalStatus}
        title="Purchase Order Saved"
        successMessage="The purchase order has been saved successfully."
        errorMessage="Please select a supplier and enter at least one product name before saving."
        onClose={handleCloseResult}
      />
    </>
  );
}

function DeletePOModal({ po, onClose, onConfirm }) {
  return (
    <Modal
      title="Confirm Deletion"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" icon={Trash2} onClick={() => { onConfirm(po); onClose(); }}>Delete PO</Button>
        </>
      }
    >
      <div className="text-center">
        <div className="w-14 h-14 rounded-full bg-red-100 mx-auto flex items-center justify-center mb-4">
          <AlertTriangle className="text-red-500" size={26} />
        </div>
        <p className="text-sm text-gray-500">
          Are you sure you want to delete <span className="font-semibold text-gray-800">{po.po}</span>? This action cannot be undone.
        </p>
      </div>
    </Modal>
  );
}

function ViewPOModal({ po, onClose }) {
  if (!po) return null;

  return (
    <Modal
      title={po.po}
      subtitle={`Supplier: ${po.supplier}`}
      onClose={onClose}
      footer={<Button onClick={onClose} className="w-full">Close</Button>}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-lg border border-gray-200 p-3">
            <p className="text-[10px] font-semibold tracking-wider text-gray-400 uppercase">Order Date</p>
            <p className="text-sm font-semibold text-gray-800 mt-1">{po.orderDate}</p>
          </div>
          <div className="rounded-lg border border-gray-200 p-3">
            <p className="text-[10px] font-semibold tracking-wider text-gray-400 uppercase">Delivery Date</p>
            <p className="text-sm font-semibold text-gray-800 mt-1">{po.deliveryDate}</p>
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 p-3">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold tracking-wider text-gray-400 uppercase">Status</p>
            <Badge tone={STATUS_TONE[po.status] || "neutral"}>{po.status}</Badge>
          </div>
          <p className="text-sm text-gray-600 mt-2">This purchase order is currently marked with the selected procurement status.</p>
        </div>

        <div className="rounded-lg border border-gray-200 p-3">
          <p className="text-[10px] font-semibold tracking-wider text-gray-400 uppercase">Total Amount</p>
          <p className="text-lg font-bold text-gray-900 mt-1">{po.total}</p>
        </div>
      </div>
    </Modal>
  );
}

/* ============================================================
   PURCHASE ORDERS TAB
   ============================================================ */
function OrdersTab() {
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [poModal, setPoModal] = useState(null); // null | "create" | poObject
  const [viewPo, setViewPo] = useState(null);
  const [deletePo, setDeletePo] = useState(null);

  const filtered = orders.filter((o) => {
    const matchesSearch = o.po.toLowerCase().includes(search.toLowerCase()) || o.supplier.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSave = (data) => {
    setOrders((prev) => {
      const exists = prev.some((o) => o.po === poModal?.po && poModal !== "create");

      if (!exists) {
        return [data, ...prev];
      }

      const existingOrder = getPurchaseOrderDetail(prev, poModal?.po);
      const nextStatus = data?.status?.toUpperCase() || existingOrder?.status || "DRAFT";
      const updatedOrder = {
        ...(existingOrder || {}),
        ...data,
        status: nextStatus,
      };

      return updateOrderStatus(prev, poModal?.po, nextStatus).map((order) =>
        order.po === poModal.po ? updatedOrder : order
      );
    });
  };

  const columns = [
    { key: "po", label: "PO Number", render: (o) => <span className="text-blue-900 font-semibold whitespace-nowrap">{o.po}</span> },
    { key: "supplier", label: "Supplier" },
    { key: "orderDate", label: "Order Date" },
    { key: "deliveryDate", label: "Delivery Date" },
    { key: "total", label: "Total", render: (o) => <span className="font-semibold text-gray-800">{o.total}</span> },
    { key: "status", label: "Status", render: (o) => <Badge tone={STATUS_TONE[o.status] || "neutral"}>{o.status}</Badge> },
    {
      key: "actions", label: "Actions",
      render: (o) => (
        <div className="flex items-center gap-3">
          <button onClick={() => setViewPo(o)} className="text-blue-900 hover:text-blue-700" title="View Details">View</button>
          <button onClick={() => setPoModal(o)} className="text-blue-900 hover:text-blue-700" title="Edit"><Pencil size={15} /></button>
          <button onClick={() => setDeletePo(o)} className="text-red-500 hover:text-red-600" title="Delete"><Trash2 size={15} /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-lg font-bold text-gray-900">Purchase Order Management</h3>
        <div className="flex items-center gap-3">
          <Button variant="secondary" icon={Download}>Export PDF</Button>
          <Button icon={Plus} onClick={() => setPoModal("create")}>Create PO</Button>
        </div>
      </div>

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search PO number or supplier..." className="w-full border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
            <option value="">All Statuses</option>
            <option>DRAFT</option><option>PENDING</option><option>APPROVED</option><option>RECEIVED</option><option>CANCELLED</option>
          </select>
        </div>
      </Card>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey="po"
        emptyText="No purchase orders match your filters."
        footer={<p className="text-xs text-gray-500">Showing {filtered.length} of {orders.length} purchase orders</p>}
      />

      {viewPo && <ViewPOModal po={viewPo} onClose={() => setViewPo(null)} />}
      {poModal && (
        <POModal po={poModal === "create" ? null : poModal} onClose={() => setPoModal(null)} onSave={handleSave} />
      )}
      {deletePo && (
        <DeletePOModal po={deletePo} onClose={() => setDeletePo(null)} onConfirm={(o) => setOrders((prev) => prev.filter((x) => x.po !== o.po))} />
      )}
    </div>
  );
}

/* ============================================================
   SUPPLIER — Add/Update modal
   ============================================================ */
function SupplierModal({ supplier, onClose, onSave }) {
  const isEdit = !!supplier;
  const [company, setCompany] = useState(supplier?.company || "");
  const [contact, setContact] = useState(supplier?.contact || "");
  const [email, setEmail] = useState(supplier?.email || "");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState(supplier?.category || "");
  const [address, setAddress] = useState("");
  const [modalStatus, setModalStatus] = useState(null);

  const handleSave = () => {
    if (!company.trim()) {
      setModalStatus("error");
      return;
    }
    onSave({
      id: supplier?.id || `SUP-${Math.floor(Math.random() * 90000 + 10000)}`,
      company, contact, email, category,
      status: supplier?.status || "ACTIVE",
      date: supplier?.date || new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
    });
    setModalStatus("success");
  };

  const handleCloseResult = () => {
    const wasSuccess = modalStatus === "success";
    setModalStatus(null);
    if (wasSuccess) onClose();
  };

  return (
    <>
      <Modal
        title={isEdit ? "Update Supplier" : "Add Supplier"}
        subtitle="Manage and monitor global supply chain partners."
        onClose={onClose}
        footer={
          <>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave}>{isEdit ? "Save Changes" : "Save Supplier"}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Company Name">
              <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} className={inputClass} />
            </FormField>
            <FormField label="Contact Person">
              <input type="text" value={contact} onChange={(e) => setContact(e.target.value)} className={inputClass} />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Email Address">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
            </FormField>
            <FormField label="Contact Number">
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Category">
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${inputClass} text-gray-600`}>
                <option value="">Select Category</option>
                <option>Freight</option><option>Hardware</option><option>Consumables</option><option>Raw Materials</option>
              </select>
            </FormField>
            <FormField label="Headquarters Address">
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, City, State, Zip Code" className={inputClass} />
            </FormField>
          </div>
        </div>
      </Modal>

      <ResultModal
        status={modalStatus}
        title="Supplier Saved"
        successMessage="The supplier has been saved successfully."
        errorMessage="Please enter a company name before saving."
        onClose={handleCloseResult}
      />
    </>
  );
}

function DeleteSupplierModal({ supplier, onClose, onConfirm }) {
  return (
    <Modal
      title="Confirm Deletion"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" icon={Trash2} onClick={() => { onConfirm(supplier); onClose(); }}>Delete Supplier</Button>
        </>
      }
    >
      <div className="text-center">
        <div className="w-14 h-14 rounded-full bg-red-100 mx-auto flex items-center justify-center mb-4">
          <AlertTriangle className="text-red-500" size={26} />
        </div>
        <p className="text-sm text-gray-500">
          Are you sure you want to delete <span className="font-semibold text-gray-800">{supplier.company}</span>? This action cannot be undone.
        </p>
      </div>
    </Modal>
  );
}

function ViewSupplierModal({ supplier, onClose }) {
  if (!supplier) return null;

  return (
    <Modal
      title={supplier.company}
      subtitle={`Supplier ID: ${supplier.id}`}
      onClose={onClose}
      footer={<Button onClick={onClose} className="w-full">Close</Button>}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-lg border border-gray-200 p-3">
            <p className="text-[10px] font-semibold tracking-wider text-gray-400 uppercase">Contact Person</p>
            <p className="text-sm font-semibold text-gray-800 mt-1">{supplier.contact}</p>
          </div>
          <div className="rounded-lg border border-gray-200 p-3">
            <p className="text-[10px] font-semibold tracking-wider text-gray-400 uppercase">Email</p>
            <p className="text-sm font-semibold text-gray-800 mt-1">{supplier.email}</p>
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 p-3">
          <p className="text-[10px] font-semibold tracking-wider text-gray-400 uppercase">Category</p>
          <p className="text-sm font-semibold text-gray-800 mt-1">{supplier.category}</p>
        </div>

        <div className="rounded-lg border border-gray-200 p-3">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold tracking-wider text-gray-400 uppercase">Status</p>
            <Badge tone={supplier.status === "ACTIVE" ? "success" : "danger"}>{supplier.status}</Badge>
          </div>
          <p className="text-sm text-gray-600 mt-2">This supplier is currently marked with the selected partnership status.</p>
        </div>
      </div>
    </Modal>
  );
}

/* ============================================================
   SUPPLIER MANAGEMENT TAB
   ============================================================ */
function SuppliersTab() {
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [supplierModal, setSupplierModal] = useState(null); // null | "create" | supplierObject
  const [viewSupplier, setViewSupplier] = useState(null);
  const [deleteSupplier, setDeleteSupplier] = useState(null);

  const filtered = suppliers.filter((s) => {
    const matchesSearch = s.company.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSave = (data) => {
    setSuppliers((prev) => {
      const exists = prev.some((s) => s.id === supplierModal?.id && supplierModal !== "create");
      return exists ? prev.map((s) => (s.id === supplierModal.id ? data : s)) : [data, ...prev];
    });
  };

  const columns = [
    { key: "id", label: "Supplier ID", render: (s) => <span className="text-blue-900 font-semibold whitespace-nowrap">{s.id}</span> },
    { key: "company", label: "Company Name", render: (s) => <span className="font-semibold text-gray-800">{s.company}</span> },
    { key: "contact", label: "Contact", render: (s) => <div><span className="text-gray-700">{s.contact}</span><br /><span className="text-xs text-gray-400">{s.email}</span></div> },
    { key: "category", label: "Category", render: (s) => <Badge tone="neutral">{s.category}</Badge> },
    { key: "status", label: "Status", render: (s) => <Badge tone={s.status === "ACTIVE" ? "success" : "danger"}>{s.status}</Badge> },
    { key: "date", label: "Created Date" },
    {
      key: "actions", label: "Actions",
      render: (s) => (
        <div className="flex items-center gap-3">
          <button onClick={() => setViewSupplier(s)} className="text-blue-900 hover:text-blue-700" title="View Details">View</button>
          <button onClick={() => setSupplierModal(s)} className="text-blue-900 hover:text-blue-700" title="Edit"><Pencil size={15} /></button>
          <button onClick={() => setDeleteSupplier(s)} className="text-red-500 hover:text-red-600" title="Delete"><Trash2 size={15} /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Supplier Management</h3>
          <p className="text-sm text-gray-500">Manage and monitor global supply chain partners.</p>
        </div>
        <Button icon={Plus} onClick={() => setSupplierModal("create")}>Add Supplier</Button>
      </div>

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search suppliers..." className="w-full border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
            <option value="">All Partners</option>
            <option>ACTIVE</option><option>INACTIVE</option>
          </select>
        </div>
      </Card>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey="id"
        emptyText="No suppliers match your filters."
        footer={<p className="text-xs text-gray-500">Showing {filtered.length} of {suppliers.length} suppliers</p>}
      />

      {viewSupplier && <ViewSupplierModal supplier={viewSupplier} onClose={() => setViewSupplier(null)} />}
      {supplierModal && (
        <SupplierModal supplier={supplierModal === "create" ? null : supplierModal} onClose={() => setSupplierModal(null)} onSave={handleSave} />
      )}
      {deleteSupplier && (
        <DeleteSupplierModal supplier={deleteSupplier} onClose={() => setDeleteSupplier(null)} onConfirm={(s) => setSuppliers((prev) => prev.filter((x) => x.id !== s.id))} />
      )}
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