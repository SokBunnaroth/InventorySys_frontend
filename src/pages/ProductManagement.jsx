import React, { useState } from "react";
import { Search, Plus, X, Upload, Pencil, AlertTriangle, Package } from "lucide-react";

function ProductCard({ product, onClick }) {
  return (
    <button onClick={onClick} className="bg-white rounded-lg border border-gray-200 p-4 text-left hover:shadow-md transition-shadow">
      <div className="w-full aspect-square rounded-md bg-gray-100 flex items-center justify-center mb-3">
        <Package size={28} className="text-gray-300" />
      </div>
      <h3 className="text-sm font-semibold text-gray-800 leading-snug">{product.name}</h3>
      <div className="flex items-center justify-between mt-2">
        <span className="text-xs text-gray-400">SKU: {product.sku}</span>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${product.status === "ACTIVE" ? "bg-emerald-100 text-emerald-600" : "bg-gray-100 text-gray-500"}`}>
          {product.status}
        </span>
      </div>
    </button>
  );
}

function AddProductModal({ onClose, onSave }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [stockStatus, setStockStatus] = useState("In Stock");

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-5 right-5 text-gray-400 hover:text-gray-600"><X size={20} /></button>
        <h3 className="text-lg font-bold text-gray-900">Add New Product</h3>
        <p className="text-sm text-gray-500 mt-1">Enter details to register a new item in the warehouse catalog.</p>
        <div className="mt-5 border-2 border-dashed border-gray-200 rounded-lg py-8 flex flex-col items-center justify-center gap-2 text-gray-400">
          <Upload size={24} /><span className="text-sm font-medium text-gray-500">Upload Product Image</span>
        </div>
        <div className="mt-5 space-y-4">
          <div>
            <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Product Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5" />
          </div>
          <div>
            <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
              <option value="">Select Category</option><option>Hardware</option><option>Electronics</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Initial Stock Status</label>
            <select value={stockStatus} onChange={(e) => setStockStatus(e.target.value)} className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
              <option>In Stock</option><option>Low Stock</option><option>Out of Stock</option>
            </select>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-md border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
          <button onClick={() => { onSave({ name, category, stockStatus }); onClose(); }} className="flex-1 py-2.5 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800">Save Product</button>
        </div>
      </div>
    </div>
  );
}

function ProductDetailPanel({ product, onClose, onEdit }) {
  if (!product) return null;
  return (
    <div className="fixed inset-0 bg-black/40 flex justify-end z-50">
      <div className="bg-white w-full max-w-md h-full p-6 overflow-y-auto relative">
        <button onClick={onClose} className="absolute top-5 right-5 text-gray-400 hover:text-gray-600"><X size={20} /></button>
        <p className="text-xs font-semibold tracking-wide text-gray-400 uppercase">Product Detail</p>
        <h3 className="text-xl font-bold text-gray-900 mt-1">{product.name}</h3>
        <p className="text-xs text-gray-400 mt-1">ID: {product.sku}</p>
        <div className="grid grid-cols-2 gap-4 mt-5">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Current Stock</p>
            <p className="text-xl font-bold text-gray-900 mt-1">850 Units</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Inventory Status</p>
            <span className="inline-block mt-2 text-[11px] font-semibold px-2 py-1 rounded bg-emerald-100 text-emerald-600">Active</span>
          </div>
        </div>
        <button onClick={() => onEdit(product)} className="w-full mt-6 flex items-center justify-center gap-2 py-2.5 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800">
          <Pencil size={15} />Edit Item
        </button>
      </div>
    </div>
  );
}

function EditProductModal({ product, onClose, onSave }) {
  const [name, setName] = useState(product?.name || "");
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-6 relative">
        <button onClick={onClose} className="absolute top-5 right-5 text-gray-400 hover:text-gray-600"><X size={20} /></button>
        <h3 className="text-lg font-bold text-gray-900">Edit Product</h3>
        <div className="mt-5 space-y-4">
          <div>
            <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Product Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5" />
          </div>
          <div>
            <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">SKU Code</label>
            <input type="text" value={product?.sku || ""} disabled className="w-full mt-1 border border-gray-200 bg-gray-50 rounded-md text-sm px-3 py-2.5 text-gray-400" />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-md border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
          <button onClick={() => { onSave({ ...product, name }); onClose(); }} className="flex-1 py-2.5 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800">Save Changes</button>
        </div>
      </div>
    </div>
  );
}

export default function ProductManagement() {
  const [products, setProducts] = useState([
    { name: "Precision X1 Smartwatch", sku: "WCH-2024-PX1", status: "ACTIVE" },
    { name: "AudioCore Pro Hub", sku: "AUD-8829-PRO", status: "ACTIVE" },
    { name: "Velocity Runners Gen 2", sku: "SHO-1011-VEL", status: "ACTIVE" },
    { name: "LogisScan Pro XL", sku: "LOG-3342-XLP", status: "ACTIVE" },
  ]);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [detailProduct, setDetailProduct] = useState(null);
  const [editProduct, setEditProduct] = useState(null);

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Product Catalog</h2>
          <p className="text-sm text-gray-500">Manage and monitor your product inventory catalog.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search SKU or Name..." className="border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5 w-56" />
          </div>
          <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 bg-blue-900 text-white text-sm font-semibold px-4 py-2.5 rounded-md hover:bg-blue-800 whitespace-nowrap">
            <Plus size={16} />Add Product
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-5">
        {filtered.map((product) => (
          <ProductCard key={product.sku} product={product} onClick={() => setDetailProduct(product)} />
        ))}
      </div>

      {showAdd && (
        <AddProductModal onClose={() => setShowAdd(false)} onSave={(p) => setProducts((prev) => [...prev, { name: p.name || "Untitled", sku: `SKU-${Math.floor(Math.random() * 90000 + 10000)}`, status: "ACTIVE" }])} />
      )}
      {detailProduct && (
        <ProductDetailPanel product={detailProduct} onClose={() => setDetailProduct(null)} onEdit={(p) => { setEditProduct(p); setDetailProduct(null); }} />
      )}
      {editProduct && (
        <EditProductModal product={editProduct} onClose={() => setEditProduct(null)} onSave={(updated) => setProducts((prev) => prev.map((p) => (p.sku === updated.sku ? updated : p)))} />
      )}
    </>
  );
}