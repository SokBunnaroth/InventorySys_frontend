import React, { useState, useRef, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Search, Plus, X, Upload, Pencil, Trash2, AlertTriangle, Package, Check } from "lucide-react";

function ResultModal({ status, successMessage, errorMessage, onClose }) {
  if (!status) return null;
  const isSuccess = status === "success";
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[60] px-4">
      <div className="bg-white rounded-xl p-8 w-full max-w-sm text-center shadow-xl">
        <div className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center mb-4 ${isSuccess ? "bg-emerald-100" : "bg-red-100"}`}>
          {isSuccess ? <Check className="text-emerald-500" size={28} /> : <X className="text-red-500" size={28} />}
        </div>
        <h3 className="text-lg font-bold text-gray-900">{isSuccess ? "Product Saved!" : "Save Failed"}</h3>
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

function ProductCard({ product, onClick }) {
  return (
    <button
      onClick={onClick}
      className="bg-white rounded-lg border border-gray-200 p-4 text-left hover:shadow-md transition-shadow"
    >
      <div className="w-full aspect-square rounded-md bg-gray-100 flex items-center justify-center mb-3 overflow-hidden">
        {product.image ? (
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <Package size={28} className="text-gray-300" />
        )}
      </div>
      <h3 className="text-sm font-semibold text-gray-800 leading-snug">{product.name}</h3>
      <div className="flex items-center justify-between mt-2">
        <span className="text-xs text-gray-400">SKU: {product.sku}</span>
        <span
          className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
            product.status === "ACTIVE" ? "bg-emerald-100 text-emerald-600" : "bg-gray-100 text-gray-500"
          }`}
        >
          {product.status}
        </span>
      </div>
    </button>
  );
}

function AddProductModal({ onClose, onSave }) {
  const fileInputRef = useRef(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [description, setDescription] = useState("");
  const [stockStatus, setStockStatus] = useState("In Stock");
  const [imagePreview, setImagePreview] = useState(null);
  const [modalStatus, setModalStatus] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!name.trim()) {
      setModalStatus("error");
      return;
    }
    onSave?.({ name, category, brand, description, stockStatus, image: imagePreview });
    setModalStatus("success");
  };

  const handleCloseResult = () => {
    const wasSuccess = modalStatus === "success";
    setModalStatus(null);
    if (wasSuccess) onClose();
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
        <div className="bg-white rounded-xl w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
          <button onClick={onClose} className="absolute top-5 right-5 text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>

          <h3 className="text-lg font-bold text-gray-900">Add New Product</h3>
          <p className="text-sm text-gray-500 mt-1">
            Enter details to register a new item in the warehouse catalog.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />

          {imagePreview ? (
            <div className="mt-5 relative">
              <img
                src={imagePreview}
                alt="Product preview"
                className="w-full h-48 object-cover rounded-lg border border-gray-200"
              />
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 py-2 rounded-md border border-gray-300 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Change Image
                </button>
                <button
                  onClick={() => setImagePreview(null)}
                  className="flex-1 py-2 rounded-md border border-red-200 text-xs font-semibold text-red-500 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 border-2 border-dashed border-gray-200 rounded-lg py-8 flex flex-col items-center justify-center gap-2 text-gray-400 cursor-pointer hover:bg-gray-50 hover:border-blue-300 transition-colors"
            >
              <Upload size={24} />
              <span className="text-sm font-medium text-gray-500">Upload Product Image</span>
              <span className="text-xs text-gray-400">PNG, JPG or WebP (max. 5MB)</span>
            </div>
          )}

          <div className="mt-5 space-y-4">
            <div>
              <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                Product Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Precision Running Pro X1"
                className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600"
                >
                  <option value="">Select Category</option>
                  <option>Hardware</option>
                  <option>Electronics</option>
                  <option>Footwear</option>
                  <option>Peripherals</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                  Brand
                </label>
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600"
                >
                  <option value="">Select Brand</option>
                  <option>SwiftLine Elite</option>
                  <option>OptiCore Tech</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter technical specifications and usage instructions..."
                rows={3}
                className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5 resize-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                Initial Stock Status
              </label>
              <select
                value={stockStatus}
                onChange={(e) => setStockStatus(e.target.value)}
                className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600"
              >
                <option>In Stock</option>
                <option>Low Stock</option>
                <option>Out of Stock</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-md border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex-1 py-2.5 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800"
            >
              Save Product
            </button>
          </div>
        </div>
      </div>

      <ResultModal
        status={modalStatus}
        successMessage="The new product has been added to the catalog successfully."
        errorMessage="Please enter a product name before saving."
        onClose={handleCloseResult}
      />
    </>
  );
}

function EditProductModal({ product, onClose, onSave }) {
  const fileInputRef = useRef(null);
  const [name, setName] = useState(product?.name || "");
  const [category, setCategory] = useState(product?.category || "Footwear");
  const [brand, setBrand] = useState(product?.brand || "SwiftLine Elite");
  const [price, setPrice] = useState(product?.price || "189.99");
  const [stock, setStock] = useState(product?.stock || "1240");
  const [lowLimit, setLowLimit] = useState(product?.lowLimit || "200");
  const [imagePreview, setImagePreview] = useState(product?.image || null);
  const [modalStatus, setModalStatus] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!name.trim()) {
      setModalStatus("error");
      return;
    }
    onSave?.({ ...product, name, category, brand, price, stock, lowLimit, image: imagePreview });
    setModalStatus("success");
  };

  const handleCloseResult = () => {
    const wasSuccess = modalStatus === "success";
    setModalStatus(null);
    if (wasSuccess) onClose();
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
        <div className="bg-white rounded-xl w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
          <button onClick={onClose} className="absolute top-5 right-5 text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>

          <h3 className="text-lg font-bold text-gray-900">Edit Product</h3>
          <p className="text-xs text-gray-400 mt-1">System Action: updateProduct()</p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />

          <div className="flex items-center gap-3 mt-4">
            <div className="w-14 h-14 rounded-md bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
              {imagePreview ? (
                <img src={imagePreview} alt={name} className="w-full h-full object-cover" />
              ) : (
                <Package size={20} className="text-gray-300" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">{product?.name}</p>
              <p className="text-xs text-gray-400">{product?.sku}</p>
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="ml-auto text-xs font-semibold text-blue-900 hover:underline"
            >
              Change Image
            </button>
          </div>

          <div className="mt-6">
            <p className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-3">Core Identity</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                  Product Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                  SKU Code
                </label>
                <input
                  type="text"
                  value={product?.sku || ""}
                  disabled
                  className="w-full mt-1 border border-gray-200 bg-gray-50 rounded-md text-sm px-3 py-2.5 text-gray-400"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                  Category
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                  Brand
                </label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5"
                />
              </div>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-3">Logistics &amp; Value</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                  Selling Price (USD)
                </label>
                <input
                  type="text"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="$ 0.00"
                  className="w-full mt-1 border border-gray-300 rounded-md text-sm px-3 py-2.5"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                  Stock Levels (Units)
                </label>
                <div className="flex gap-2 mt-1">
                  <input
                    type="text"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full border border-gray-300 rounded-md text-sm px-3 py-2.5"
                  />
                  <input
                    type="text"
                    value={lowLimit}
                    onChange={(e) => setLowLimit(e.target.value)}
                    placeholder="Low limit"
                    className="w-24 border border-gray-300 rounded-md text-sm px-3 py-2.5"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-3">Specifications</p>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-[10px] font-semibold tracking-wide text-gray-400 uppercase">Weight</p>
                <p className="text-sm font-semibold text-gray-800 mt-1">210g</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold tracking-wide text-gray-400 uppercase">Colorway</p>
                <p className="text-sm font-semibold text-gray-800 mt-1">Crimson/Grey</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold tracking-wide text-gray-400 uppercase">Last Sync</p>
                <p className="text-sm font-semibold text-gray-800 mt-1">2h ago</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <button
              onClick={handleSave}
              className="flex-1 py-2.5 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800"
            >
              Save Changes
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-md border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>

      <ResultModal
        status={modalStatus}
        successMessage="Product changes have been saved successfully."
        errorMessage="Please enter a product name before saving."
        onClose={handleCloseResult}
      />
    </>
  );
}

function ProductDetailPanel({ product, onClose, onEdit, onDelete }) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-end z-50">
      <div className="bg-white w-full max-w-md h-full p-6 overflow-y-auto relative">
        <button onClick={onClose} className="absolute top-5 right-5 text-gray-400 hover:text-gray-600">
          <X size={20} />
        </button>

        <div className="w-full h-40 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden mb-4">
          {product.image ? (
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <Package size={32} className="text-gray-300" />
          )}
        </div>

        <p className="text-xs font-semibold tracking-wide text-gray-400 uppercase">Product Detail</p>
        <h3 className="text-xl font-bold text-gray-900 mt-1">{product.name}</h3>
        <p className="text-xs text-gray-400 mt-1">ID: {product.sku}</p>

        <div className="grid grid-cols-2 gap-4 mt-5">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Current Stock</p>
            <p className="text-xl font-bold text-gray-900 mt-1">{product.stock || "850"} Units</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Inventory Status</p>
            <span className="inline-block mt-2 text-[11px] font-semibold px-2 py-1 rounded bg-emerald-100 text-emerald-600">
              Active
            </span>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-3">Technical Specs</p>
          <div className="space-y-3">
            {[
              ["Manufacturer", product.manufacturer || "OptiCore Tech"],
              ["Model Number", product.model || "PX-440-S"],
              ["Batch Code", product.batch || "B-2024-089"],
              ["Last Calibration", product.lastCalibration || "Oct 12, 2023"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between text-sm border-b border-gray-100 pb-2">
                <span className="text-gray-500">{label}</span>
                <span className="text-gray-800 font-semibold">{value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1">Operational Note</p>
          <p className="text-sm text-amber-800">
            This item is currently flagged for a mandatory quarterly stock audit.
            Please ensure all units are physically verified before the next
            inventory cycle starts on Friday.
          </p>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={() => onEdit(product)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800"
          >
            <Pencil size={15} />
            Edit Item
          </button>
          <button
            onClick={() => onDelete(product)}
            className="px-4 py-2.5 rounded-md border border-red-200 text-red-500 hover:bg-red-50"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteProductModal({ product, onClose, onConfirm }) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl w-full max-w-sm p-6 text-center">
        <div className="w-14 h-14 rounded-full bg-red-100 mx-auto flex items-center justify-center mb-4">
          <AlertTriangle className="text-red-500" size={26} />
        </div>

        <h3 className="text-lg font-bold text-gray-900">Delete Product</h3>
        <p className="text-sm text-gray-500 mt-2">
          Are you sure you want to delete this product? This action cannot be
          undone and will remove all associated data.
        </p>

        <div className="bg-gray-50 rounded-lg p-4 mt-4 text-left">
          <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Product Details</p>
          <p className="text-sm font-semibold text-gray-800 mt-1">{product.name}</p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-gray-400">{product.sku}</span>
            <span className="text-xs text-gray-400">v2.4.0</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <button
            onClick={() => {
              onConfirm(product);
              onClose();
            }}
            className="flex-1 py-2.5 rounded-md bg-red-500 text-white text-sm font-semibold hover:bg-red-600"
          >
            Delete Product
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-md border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProductManagement() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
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
  const [deleteProduct, setDeleteProduct] = useState(null);

  useEffect(() => {
    if (searchParams.get("action") === "add-product") {
      setShowAdd(true);
      navigate("/products", { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddProduct = (newProduct) => {
    setProducts((prev) => [
      ...prev,
      {
        name: newProduct.name || "Untitled Product",
        sku: `SKU-${Math.floor(Math.random() * 90000 + 10000)}`,
        status: newProduct.stockStatus === "Out of Stock" ? "INACTIVE" : "ACTIVE",
        image: newProduct.image || null,
      },
    ]);
  };

  const handleSaveEdit = (updated) => {
    setProducts((prev) =>
      prev.map((p) => (p.sku === updated.sku ? { ...p, name: updated.name, image: updated.image } : p))
    );
  };

  const handleDeleteConfirm = (product) => {
    setProducts((prev) => prev.filter((p) => p.sku !== product.sku));
    setDetailProduct(null);
  };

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
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU or Name..."
              className="border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5 w-56"
            />
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 bg-blue-900 text-white text-sm font-semibold px-4 py-2.5 rounded-md hover:bg-blue-800 whitespace-nowrap"
          >
            <Plus size={16} />
            Add Product
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-5">
        {filtered.map((product) => (
          <ProductCard key={product.sku} product={product} onClick={() => setDetailProduct(product)} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-10">No products match your search.</p>
      )}

      {showAdd && <AddProductModal onClose={() => setShowAdd(false)} onSave={handleAddProduct} />}

      {detailProduct && (
        <ProductDetailPanel
          product={detailProduct}
          onClose={() => setDetailProduct(null)}
          onEdit={(p) => {
            setEditProduct(p);
            setDetailProduct(null);
          }}
          onDelete={(p) => {
            setDeleteProduct(p);
            setDetailProduct(null);
          }}
        />
      )}

      {editProduct && (
        <EditProductModal product={editProduct} onClose={() => setEditProduct(null)} onSave={handleSaveEdit} />
      )}

      {deleteProduct && (
        <DeleteProductModal
          product={deleteProduct}
          onClose={() => setDeleteProduct(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </>
  );
}