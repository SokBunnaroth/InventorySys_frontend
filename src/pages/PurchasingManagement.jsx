import React, { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  Eye,
  Edit,
  Truck,
  FileText,
  Download,
  Search,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  PageHeader,
  Button,
  TabGroup,
  DataTable,
  Modal,
  FormField,
  ResultModal,
  DeleteConfirmModal,
  inputClass,
} from "../components/ui";
import { apiRequest } from "../Service/api.js";

function nowLocal() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

// Helper to normalize status values
function parseStatus(val) {
  if (val === undefined || val === null || val === "") return "Active";
  if (
    val === true ||
    val === 1 ||
    val === "1" ||
    String(val).toLowerCase() === "active"
  ) {
    return "Active";
  }
  return "Inactive";
}

/* --- Status Badge Component --- */
function StatusBadge({ status }) {
  const norm = parseStatus(status);
  const isActive = norm === "Active";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
        isActive
          ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
          : "bg-gray-100 text-gray-700 border border-gray-200"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
          isActive ? "bg-emerald-500" : "bg-gray-400"
        }`}
      />
      {norm}
    </span>
  );
}

/* --- Status Filter Bar Component --- */
function StatusFilterBar({
  search,
  setSearch,
  searchPlaceholder,
  statusFilter,
  setStatusFilter,
}) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 flex items-center gap-3">
      <div className="relative max-w-md w-full">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        />
      </div>

      <div className="w-44">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm text-gray-700 bg-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
    </div>
  );
}

/* --- Supplier Modal --- */
function SupplierModal({ supplier, onClose, onSaveSuccess }) {
  const [name, setName] = useState(
    supplier?.supplier_name || supplier?.name || "",
  );
  const [contact, setContact] = useState(supplier?.contact_person || "");
  const [phone, setPhone] = useState(supplier?.phone || "");
  const [email, setEmail] = useState(supplier?.email || "");
  const [address, setAddress] = useState(supplier?.address || "");
  const [paymentTerm, setPaymentTerm] = useState(
    supplier?.payment_term || "Net 30",
  );
  const [status, setStatus] = useState(
    parseStatus(supplier?.status ?? supplier?.is_active),
  );
  const [modalStatus, setModalStatus] = useState(null);

  const handleSave = async () => {
    if (!name.trim()) return setModalStatus("error");

    // Unified payload matching both supplier_name and name keys to ensure PHP receives values
    const payload = {
      supplier_id: supplier?.supplier_id || supplier?.id,
      id: supplier?.supplier_id || supplier?.id,
      supplier_name: name,
      name: name,
      contact_person: contact,
      phone: phone,
      email: email,
      address: address,
      payment_term: paymentTerm,
      status: status,
      is_active: status === "Active" ? 1 : 0,
    };

    try {
      const method = supplier ? "PUT" : "POST";
      await apiRequest("supplier.php", method, payload);
      setModalStatus("success");
    } catch {
      setModalStatus("error");
    }
  };

  return (
    <>
      <Modal
        title={supplier ? "Edit Supplier" : "Add Supplier"}
        subtitle="Manage vendor identity and payment policies."
        onClose={onClose}
        footer={
          <>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Supplier</Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Supplier Name *">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Company Name"
              className={inputClass}
              required
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Contact Person">
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="John Doe"
                className={inputClass}
              />
            </FormField>
            <FormField label="Phone">
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+123456789"
                className={inputClass}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Email">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vendor@example.com"
                className={inputClass}
              />
            </FormField>
            <FormField label="Payment Term">
              <select
                value={paymentTerm}
                onChange={(e) => setPaymentTerm(e.target.value)}
                className={inputClass}
              >
                <option value="COD">COD</option>
                <option value="Net 15">Net 15</option>
                <option value="Net 30">Net 30</option>
                <option value="Net 60">Net 60</option>
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Status">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={inputClass}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </FormField>
          </div>
          <FormField label="Address">
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street address, City..."
              className={inputClass}
              rows={2}
            />
          </FormField>
        </div>
      </Modal>

      <ResultModal
        status={modalStatus}
        title="Supplier Status"
        successMessage="Supplier processed successfully."
        errorMessage="Failed to save supplier. Please verify inputs."
        onClose={() => {
          setModalStatus(null);
          if (modalStatus === "success") {
            onSaveSuccess();
            onClose();
          }
        }}
      />
    </>
  );
}

/* --- Supplier Tab --- */
function SuppliersTab() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modal, setModal] = useState(null);
  const [deleteRec, setDeleteRec] = useState(null);

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const data = await apiRequest("supplier.php");
      setSuppliers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleDelete = async () => {
    if (!deleteRec) return;
    const targetId = deleteRec.supplier_id || deleteRec.id;
    try {
      // Send both URL parameters to accommodate different PHP routing styles
      await apiRequest(
        `supplier.php?supplier_id=${targetId}&id=${targetId}`,
        "DELETE",
      );
      setDeleteRec(null);
      fetchSuppliers();
    } catch (err) {
      console.error("Delete supplier error:", err);
    }
  };

  const filtered = suppliers.filter((s) => {
    const sName = s.supplier_name || s.name || "";
    const matchesSearch =
      sName.toLowerCase().includes(search.toLowerCase()) ||
      (s.contact_person &&
        s.contact_person.toLowerCase().includes(search.toLowerCase()));

    const itemStatus = parseStatus(s.status ?? s.is_active);
    const matchesStatus =
      statusFilter === "all" ||
      itemStatus.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const columns = [
    {
      key: "supplier_id",
      label: "ID",
      render: (r) => (
        <span className="font-semibold text-blue-900">
          #{r.supplier_id || r.id}
        </span>
      ),
    },
    {
      key: "supplier_name",
      label: "Supplier Name",
      render: (r) => r.supplier_name || r.name || "--",
    },
    {
      key: "contact_person",
      label: "Contact Person",
      render: (r) => r.contact_person || "--",
    },
    { key: "phone", label: "Phone", render: (r) => r.phone || "--" },
    { key: "email", label: "Email", render: (r) => r.email || "--" },
    {
      key: "payment_term",
      label: "Payment Term",
      render: (r) => r.payment_term || "--",
    },
    {
      key: "status",
      label: "Status",
      render: (r) => <StatusBadge status={r.status ?? r.is_active} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div className="flex items-center gap-3">
          <button
            onClick={() => setModal(r)}
            className="text-gray-500 hover:text-gray-700"
            title="Edit"
          >
            <Edit size={15} />
          </button>
          <button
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
        <h3 className="text-lg font-bold text-gray-900">
          Registered Suppliers
        </h3>
        <Button icon={Plus} onClick={() => setModal("create")}>
          Add Supplier
        </Button>
      </div>

      <StatusFilterBar
        search={search}
        setSearch={setSearch}
        searchPlaceholder="Search by supplier or contact name..."
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
      />

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.supplier_id || r.id}
        emptyText={loading ? "Loading..." : "No suppliers found."}
      />
      {modal && (
        <SupplierModal
          supplier={modal === "create" ? null : modal}
          onClose={() => setModal(null)}
          onSaveSuccess={fetchSuppliers}
        />
      )}
      {deleteRec && (
        <DeleteConfirmModal
          title="Delete Supplier"
          name={deleteRec.supplier_name || deleteRec.name}
          onClose={() => setDeleteRec(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

/* --- Purchase Order Modal --- */
function PurchaseOrderModal({
  entry,
  readOnly,
  suppliers = [],
  onClose,
  onSaveSuccess,
}) {
  // 1. Filter only active suppliers using the parseStatus helper
  const activeSuppliers = suppliers.filter(
    (s) => parseStatus(s.status ?? s.is_active) === "Active",
  );

  // 2. Default supplier ID to entry value or first active supplier
  const [supplierId, setSupplierId] = useState(
    entry?.supplier_id ||
      activeSuppliers[0]?.supplier_id ||
      activeSuppliers[0]?.id ||
      "",
  );

  const [branchId, setBranchId] = useState(entry?.branch_id || "1");
  const [employeeId, setEmployeeId] = useState(entry?.employee_id || "1");
  const [poNumber, setPoNumber] = useState(
    entry?.po_number || `PO-${Date.now().toString().slice(-6)}`,
  );
  const [orderDate, setOrderDate] = useState(entry?.order_date || nowLocal());
  const [expectedDate, setExpectedDate] = useState(entry?.expected_date || "");
  const [status, setStatus] = useState(
    parseStatus(entry?.status ?? entry?.is_active),
  );

  const [productId, setProductId] = useState("");
  const [qty, setQty] = useState(1);
  const [unitCost, setUnitCost] = useState("");

  const [modalStatus, setModalStatus] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleSave = async () => {
    if (
      !supplierId ||
      !branchId ||
      !employeeId ||
      !poNumber ||
      (!readOnly && !productId)
    ) {
      return setModalStatus("error");
    }

    const calculatedSubtotal = Number(qty) * Number(unitCost || 0);

    const payload = {
      supplier_id: supplierId,
      branch_id: branchId,
      employee_id: employeeId,
      po_number: poNumber,
      order_date: orderDate,
      expected_date: expectedDate || null,
      total_amount: calculatedSubtotal,
      status: status,
      items: [
        {
          product_id: productId,
          quantity: qty,
          unit_cost: unitCost || 0.0,
        },
      ],
    };

    try {
      await apiRequest("purchase_order.php", "POST", payload);
      setModalStatus("success");
    } catch {
      setModalStatus("error");
    }
  };

  const handleExportSinglePO = async () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF();

      doc.setFontSize(20);
      doc.setTextColor(30, 41, 59);
      doc.text("PURCHASE ORDER", 14, 20);

      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`PO Number: ${entry?.po_number || poNumber}`, 14, 28);
      doc.text(`Order Date: ${entry?.order_date || orderDate}`, 14, 34);
      doc.text(
        `Expected Date: ${entry?.expected_date || expectedDate || "N/A"}`,
        14,
        40,
      );
      doc.text(
        `Status: ${parseStatus(entry?.status ?? entry?.is_active)}`,
        14,
        46,
      );

      doc.setDrawColor(226, 232, 240);
      doc.line(14, 51, 196, 51);

      doc.setFontSize(11);
      doc.setTextColor(30, 41, 59);
      doc.text("Supplier Details", 14, 59);
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(
        `Supplier: ${entry?.supplier_name || entry?.name || "N/A"}`,
        14,
        66,
      );
      doc.text(`Branch ID: ${entry?.branch_id || branchId}`, 100, 66);
      doc.text(`Employee ID: ${entry?.employee_id || employeeId}`, 100, 72);

      let items = [];
      try {
        const details = await apiRequest(
          `purchase_order_detail.php?po_id=${entry?.purchase_order_id}`,
        );
        if (Array.isArray(details) && details.length > 0) {
          items = details;
        }
      } catch {}

      const tableBody =
        items.length > 0
          ? items.map((item) => [
              `#${item.product_id}`,
              item.quantity,
              `$${Number(item.unit_cost).toFixed(2)}`,
              `$${Number(item.subtotal || item.quantity * item.unit_cost).toFixed(2)}`,
            ])
          : [
              [
                `#${productId || "1"}`,
                entry?.total_items || qty || 1,
                `$${Number(entry?.total_amount || 0).toFixed(2)}`,
                `$${Number(entry?.total_amount || 0).toFixed(2)}`,
              ],
            ];

      autoTable(doc, {
        startY: 80,
        head: [["Product ID", "Quantity", "Unit Cost", "Subtotal"]],
        body: tableBody,
        headStyles: { fillColor: [30, 41, 59] },
        styles: { fontSize: 10 },
      });

      const finalY = doc.lastAutoTable.finalY + 12;
      doc.setFontSize(12);
      doc.setTextColor(16, 185, 129);
      doc.text(
        `Total Amount: $${Number(entry?.total_amount || 0).toFixed(2)}`,
        135,
        finalY,
      );

      doc.save(`${entry?.po_number || "Purchase_Order"}.pdf`);
    } catch (err) {
      console.error("Export PO Error:", err);
      alert("Failed to export PO PDF.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <Modal
        title={readOnly ? "Purchase Order Details" : "Create Purchase Order"}
        subtitle={
          readOnly
            ? `PO Number: ${entry.po_number}`
            : "Generate procurement order for vendor supplies."
        }
        onClose={onClose}
        footer={
          readOnly ? (
            <div className="flex items-center gap-3 w-full">
              <Button
                variant="secondary"
                icon={Download}
                onClick={handleExportSinglePO}
                disabled={isExporting}
                className="w-1/2"
              >
                {isExporting ? "Exporting..." : "Export PO PDF"}
              </Button>
              <Button className="w-1/2" onClick={onClose}>
                Close
              </Button>
            </div>
          ) : (
            <>
              <Button variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleSave}>Issue Purchase Order</Button>
            </>
          )
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="PO Number *">
              {readOnly ? (
                <p className="text-sm font-semibold text-gray-800">
                  {poNumber}
                </p>
              ) : (
                <input
                  type="text"
                  value={poNumber}
                  onChange={(e) => setPoNumber(e.target.value)}
                  className={inputClass}
                  required
                />
              )}
            </FormField>
            <FormField label="Supplier *">
              {readOnly ? (
                <p className="text-sm text-gray-800">
                  {entry.supplier_name || entry.name}
                </p>
              ) : (
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className={inputClass}
                >
                  {activeSuppliers.length === 0 ? (
                    <option value="">No Active Suppliers Available</option>
                  ) : (
                    activeSuppliers.map((s) => (
                      <option
                        key={s.supplier_id || s.id}
                        value={s.supplier_id || s.id}
                      >
                        {s.supplier_name || s.name}
                      </option>
                    ))
                  )}
                </select>
              )}
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Branch ID">
              {readOnly ? (
                <p className="text-sm text-gray-800">{branchId}</p>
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
            <FormField label="Employee ID">
              {readOnly ? (
                <p className="text-sm text-gray-800">{employeeId}</p>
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
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Order Date">
              {readOnly ? (
                <p className="text-sm text-gray-800">{orderDate}</p>
              ) : (
                <input
                  type="date"
                  value={orderDate}
                  onChange={(e) => setOrderDate(e.target.value)}
                  className={inputClass}
                />
              )}
            </FormField>
            <FormField label="Expected Date">
              {readOnly ? (
                <p className="text-sm text-gray-800">{expectedDate || "--"}</p>
              ) : (
                <input
                  type="date"
                  value={expectedDate}
                  onChange={(e) => setExpectedDate(e.target.value)}
                  className={inputClass}
                />
              )}
            </FormField>
          </div>

          {!readOnly ? (
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Status">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className={inputClass}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </FormField>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Status">
                <StatusBadge status={entry?.status ?? entry?.is_active} />
              </FormField>
            </div>
          )}

          {!readOnly && (
            <div className="border-t border-gray-100 pt-4 space-y-3">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Line Item
              </h4>
              <div className="grid grid-cols-3 gap-3">
                <FormField label="Product ID *">
                  <input
                    type="number"
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    placeholder="Product ID"
                    className={inputClass}
                    required
                  />
                </FormField>
                <FormField label="Quantity *">
                  <input
                    type="number"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    className={inputClass}
                    min="1"
                    required
                  />
                </FormField>
                <FormField label="Unit Cost ($) *">
                  <input
                    type="number"
                    step="0.01"
                    value={unitCost}
                    onChange={(e) => setUnitCost(e.target.value)}
                    placeholder="0.00"
                    className={inputClass}
                    required
                  />
                </FormField>
              </div>
            </div>
          )}

          {readOnly && (
            <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
              <span className="text-sm font-semibold text-gray-600">
                Total Amount:
              </span>
              <span className="text-lg font-bold text-emerald-600">
                ${Number(entry.total_amount || 0).toFixed(2)}
              </span>
            </div>
          )}
        </div>
      </Modal>

      {!readOnly && (
        <ResultModal
          status={modalStatus}
          title="Purchase Order Status"
          successMessage="Purchase Order generated successfully."
          errorMessage="Failed to issue PO. Ensure supplier and line item inputs are valid."
          onClose={() => {
            setModalStatus(null);
            if (modalStatus === "success") {
              onSaveSuccess();
              onClose();
            }
          }}
        />
      )}
    </>
  );
}

/* --- Purchase Orders Tab --- */
function PurchaseOrdersTab() {
  const [orders, setOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modal, setModal] = useState(null);
  const [deleteRec, setDeleteRec] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const [poData, supData] = await Promise.all([
        apiRequest("purchase_order.php"),
        apiRequest("supplier.php"),
      ]);
      setOrders(Array.isArray(poData) ? poData : []);
      setSuppliers(Array.isArray(supData) ? supData : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleDelete = async () => {
    if (!deleteRec) return;
    const targetId = deleteRec.purchase_order_id || deleteRec.id;
    try {
      await apiRequest(
        `purchase_order.php?purchase_order_id=${targetId}&id=${targetId}`,
        "DELETE",
      );
      setDeleteRec(null);
      fetchOrders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      let detailsList = [];
      try {
        const poDetails = await apiRequest("purchase_order_detail.php");
        detailsList = Array.isArray(poDetails) ? poDetails : [];
      } catch (err) {
        console.warn(
          "Backend detail API unavailable, using local orders fallback.",
          err,
        );
      }

      const doc = new jsPDF();
      doc.setFontSize(18);
      doc.text("Purchase Orders Report", 14, 20);
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 28);

      if (detailsList.length > 0) {
        const tableRows = detailsList.map((item) => [
          `#${item.purchase_order_detail_id || "--"}`,
          `#${item.purchase_order_id || "--"}`,
          `#${item.product_id || "--"}`,
          item.quantity || 0,
          `$${Number(item.unit_cost || 0).toFixed(2)}`,
          `$${Number(item.subtotal || item.quantity * item.unit_cost || 0).toFixed(2)}`,
          parseStatus(item.status ?? item.is_active),
        ]);

        autoTable(doc, {
          startY: 34,
          head: [
            [
              "Detail ID",
              "PO ID",
              "Product ID",
              "Quantity",
              "Unit Cost",
              "Subtotal",
              "Status",
            ],
          ],
          body: tableRows,
          headStyles: { fillColor: [30, 41, 59] },
          styles: { fontSize: 9 },
          alternateRowStyles: { fillColor: [248, 250, 252] },
        });
      } else {
        const tableRows = filtered.map((o) => [
          o.po_number,
          o.supplier_name || o.name,
          o.order_date,
          o.expected_date || "--",
          `${o.total_items || 1} item(s)`,
          `$${Number(o.total_amount || 0).toFixed(2)}`,
          parseStatus(o.status ?? o.is_active),
        ]);

        autoTable(doc, {
          startY: 34,
          head: [
            [
              "PO Number",
              "Supplier",
              "Order Date",
              "Expected Date",
              "Ordered Items",
              "Total Cost",
              "Status",
            ],
          ],
          body: tableRows,
          headStyles: { fillColor: [30, 41, 59] },
          styles: { fontSize: 9 },
          alternateRowStyles: { fillColor: [248, 250, 252] },
        });
      }

      doc.save(`PO_Report_${nowLocal()}.pdf`);
    } catch (err) {
      console.error("Export PDF error:", err);
      alert("Failed to export PDF file.");
    } finally {
      setExporting(false);
    }
  };

  const filtered = orders.filter((o) => {
    const sName = o.supplier_name || o.name || "";
    const matchesSearch =
      o.po_number?.toLowerCase().includes(search.toLowerCase()) ||
      sName.toLowerCase().includes(search.toLowerCase());

    const itemStatus = parseStatus(o.status ?? o.is_active);
    const matchesStatus =
      statusFilter === "all" ||
      itemStatus.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const columns = [
    {
      key: "po_number",
      label: "PO Number",
      render: (r) => (
        <span className="font-semibold text-blue-900">{r.po_number}</span>
      ),
    },
    {
      key: "supplier_name",
      label: "Supplier",
      render: (r) => r.supplier_name || r.name || "--",
    },
    { key: "order_date", label: "Order Date" },
    {
      key: "expected_date",
      label: "Expected Date",
      render: (r) => r.expected_date || "--",
    },
    {
      key: "total_items",
      label: "Ordered Items",
      render: (r) => `${r.total_items || 1} item(s)`,
    },
    {
      key: "total_amount",
      label: "Total Cost",
      render: (r) => (
        <span className="font-semibold text-emerald-600">
          ${Number(r.total_amount || 0).toFixed(2)}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (r) => <StatusBadge status={r.status ?? r.is_active} />,
    },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div className="flex items-center gap-3">
          <button
            onClick={() => setModal({ mode: "view", entry: r })}
            className="text-gray-500 hover:text-gray-700"
            title="View"
          >
            <Eye size={15} />
          </button>
          <button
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
        <h3 className="text-lg font-bold text-gray-900">Purchase Orders</h3>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            icon={Download}
            onClick={handleExportPDF}
            disabled={exporting}
          >
            {exporting ? "Exporting..." : "Export PDF"}
          </Button>
          <Button icon={Plus} onClick={() => setModal("create")}>
            New Purchase Order
          </Button>
        </div>
      </div>

      <StatusFilterBar
        search={search}
        setSearch={setSearch}
        searchPlaceholder="Search by PO number or supplier name..."
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
      />

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.purchase_order_id || r.id}
        emptyText={loading ? "Loading..." : "No purchase orders found."}
      />
      {modal && (
        <PurchaseOrderModal
          entry={modal === "create" ? null : modal.entry}
          readOnly={modal !== "create" && modal.mode === "view"}
          suppliers={suppliers}
          onClose={() => setModal(null)}
          onSaveSuccess={fetchOrders}
        />
      )}
      {deleteRec && (
        <DeleteConfirmModal
          title="Delete Purchase Order"
          name={deleteRec.po_number}
          onClose={() => setDeleteRec(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

export default function PurchaseControl() {
  const [activeTab, setActiveTab] = useState("po");
  const tabs = [
    { key: "po", label: "Purchase Orders", icon: FileText },
    { key: "supplier", label: "Suppliers", icon: Truck },
  ];

  return (
    <>
      <PageHeader
        title="Procurement & Suppliers"
        subtitle="Manage supplier contacts and track incoming purchase orders."
      />
      <TabGroup tabs={tabs} active={activeTab} onChange={setActiveTab} />
      {activeTab === "po" && <PurchaseOrdersTab />}
      {activeTab === "supplier" && <SuppliersTab />}
    </>
  );
}
