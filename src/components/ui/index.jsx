import React from "react";
import { X, Check, Search, Trash2, AlertTriangle } from "lucide-react";

/* ============================================================
   PageHeader — title + subtitle + optional action button.
   Use at the top of every page for a consistent heading style.
   ============================================================ */
export function PageHeader({ title, subtitle, accent, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h2 className="text-xl font-bold text-gray-900">
          {title} {accent && <span className="text-blue-900">{accent}</span>}
        </h2>
        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/* ============================================================
   Card — the white bordered box every section sits in.
   ============================================================ */
export function Card({ children, className = "", noPadding = false }) {
  return (
    <div
      className={`bg-white rounded-lg border border-gray-200 ${noPadding ? "" : "p-5"} ${className}`}
    >
      {children}
    </div>
  );
}

/* ============================================================
   Badge — status pill. One color mapping used everywhere:
   success=emerald, danger=red, warning=amber, info=blue,
   neutral=gray. Pass a "tone" instead of a raw color class.
   ============================================================ */
const BADGE_TONES = {
  success: "bg-emerald-100 text-emerald-600",
  danger: "bg-red-100 text-red-600",
  warning: "bg-amber-100 text-amber-600",
  info: "bg-blue-100 text-blue-600",
  neutral: "bg-gray-100 text-gray-600",
};

export function Badge({ tone = "neutral", children }) {
  return (
    <span
      className={`text-[11px] font-semibold px-2 py-1 rounded ${BADGE_TONES[tone]}`}
    >
      {children}
    </span>
  );
}

/* ============================================================
   Button — primary/secondary/danger variants used everywhere.
   ============================================================ */
const BUTTON_VARIANTS = {
  primary: "bg-blue-900 text-white hover:bg-blue-800",
  secondary: "border border-gray-300 text-gray-600 hover:bg-gray-50",
  danger: "bg-red-500 text-white hover:bg-red-600",
};

export function Button({
  variant = "primary",
  icon: Icon,
  className = "",
  children,
  ...props
}) {
  return (
    <button
      className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold transition-colors whitespace-nowrap ${BUTTON_VARIANTS[variant]} ${className}`}
      {...props}
    >
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}

/* ============================================================
   TabGroup — pill tab switcher. Every module's top tabs render
   through this so active/inactive styling never drifts.
   ============================================================ */
export function TabGroup({ tabs, active, onChange }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors ${
            active === tab.key
              ? "bg-blue-900 text-white"
              : "border border-gray-300 text-gray-600 hover:bg-gray-50"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

/* ============================================================
   DataTable — headers + rows + empty state, one implementation.
   columns: [{ key, label, render?(row) }]
   ============================================================ */
export function DataTable({
  columns,
  rows,
  rowKey = "id",
  footer,
  emptyText = "No records found.",
}) {
  // Helper function to resolve key flexibly
  const getRowKey = (row, index) => {
    if (typeof rowKey === "function") {
      return rowKey(row) ?? index;
    }
    return row[rowKey] ?? row.user_id ?? row.id ?? row.username ?? index;
  };

  return (
    <Card noPadding className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[11px] text-gray-400 uppercase tracking-wide border-b border-gray-200">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="text-left font-semibold px-5 py-3 whitespace-nowrap"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="text-center text-sm text-gray-400 py-10"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr
                  key={getRowKey(row, index)}
                  className="border-b border-gray-100 last:border-0"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-5 py-3 text-gray-700">
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {footer && (
        <div className="px-5 py-3 border-t border-gray-200">{footer}</div>
      )}
    </Card>
  );
}

/* ============================================================
   Modal — popup shell used by every Add/Edit/Confirm dialog.
   Pass title, optional subtitle, children (form fields), and
   footer (action buttons).
   ============================================================ */
export function Modal({
  title,
  subtitle,
  onClose,
  children,
  footer,
  maxWidth = "max-w-lg",
}) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div
        className={`bg-white rounded-xl w-full ${maxWidth} p-6 relative max-h-[90vh] overflow-y-auto`}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-gray-600"
        >
          <X size={20} />
        </button>
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        <div className="mt-5">{children}</div>
        {footer && (
          <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   FormField — labeled wrapper for any input/select/textarea.
   ============================================================ */
export function FormField({ label, children }) {
  return (
    <div>
      <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
        {label}
      </label>
      <div className="mt-1">{children}</div>
    </div>
  );
}

export const inputClass =
  "w-full border border-gray-300 rounded-md text-sm px-3 py-2.5";
export const disabledInputClass =
  "w-full border border-gray-200 bg-gray-50 rounded-md text-sm px-3 py-2.5 text-gray-400";

/* ============================================================
   Toggle — on/off switch used by status fields.
   Uses flex justify-start/justify-end to position the knob
   instead of absolute + translate, so it renders reliably.
   ============================================================ */
export function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`inline-flex items-center w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
        checked ? "bg-emerald-500 justify-end" : "bg-gray-300 justify-start"
      }`}
    >
      <span className="w-5 h-5 bg-white rounded-full shadow-sm block" />
    </button>
  );
}

/* ============================================================
   ResultModal — the one success/fail popup used after every
   Save/Delete/Process action across the whole app.
   ============================================================ */
export function ResultModal({
  status,
  title = "Saved",
  successMessage,
  errorMessage,
  onClose,
}) {
  if (!status) return null;
  const isSuccess = status === "success";
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[60] px-4">
      <div className="bg-white rounded-xl p-8 w-full max-w-sm text-center shadow-xl">
        <div
          className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center mb-4 ${isSuccess ? "bg-emerald-100" : "bg-red-100"}`}
        >
          {isSuccess ? (
            <Check className="text-emerald-500" size={28} />
          ) : (
            <X className="text-red-500" size={28} />
          )}
        </div>
        <h3 className="text-lg font-bold text-gray-900">
          {isSuccess ? `${title} Successfully` : `${title} Failed`}
        </h3>
        <p className="text-sm text-gray-500 mt-2">
          {isSuccess ? successMessage : errorMessage}
        </p>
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

/* ============================================================
   FilterBar — search + up to 2 dropdown filters, one row.
   Used by every module's list view (Product, User, Purchasing).
   ============================================================ */
export function FilterBar({
  search,
  setSearch,
  searchPlaceholder,
  filters = [],
}) {
  return (
    <Card>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5"
          />
        </div>
        {filters.map((f) => (
          <select
            key={f.label}
            value={f.value}
            onChange={(e) => f.onChange(e.target.value)}
            className="border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600"
          >
            <option value="">{f.label}</option>
            {f.options.map((o, idx) => {
              // Extract value, label, and unique key whether 'o' is an object or a string
              const val =
                typeof o === "object" ? o.role_name || o.name || o.value : o;
              const label =
                typeof o === "object" ? o.role_name || o.name || o.label : o;
              const key =
                typeof o === "object"
                  ? o.role_id || o.id || `${val}-${idx}`
                  : `${o}-${idx}`;

              return (
                <option key={key} value={val}>
                  {label}
                </option>
              );
            })}
          </select>
        ))}
      </div>
    </Card>
  );
}
/* ============================================================
   DeleteConfirmModal — generic "are you sure" dialog used by
   every module's delete action.
   ============================================================ */
export function DeleteConfirmModal({ title, name, onClose, onConfirm }) {
  return (
    <Modal
      title="Confirm Deletion"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            icon={Trash2}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {title}
          </Button>
        </>
      }
    >
      <div className="text-center">
        <div className="w-14 h-14 rounded-full bg-red-100 mx-auto flex items-center justify-center mb-4">
          <AlertTriangle className="text-red-500" size={26} />
        </div>
        <p className="text-sm text-gray-500">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-gray-800">{name}</span>? This
          action cannot be undone.
        </p>
      </div>
    </Modal>
  );
}
