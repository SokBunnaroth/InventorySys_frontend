import React, { useState, useRef } from "react";
import { Search, Plus, Upload, Pencil, Trash2, AlertTriangle, Package, Layers, Tag, Ruler } from "lucide-react";
import { PageHeader, Card, Badge, Button, TabGroup, DataTable, Modal, FormField, Toggle, ResultModal, inputClass, disabledInputClass } from "../components/ui";

const initialProducts = [
  { name: "Precision X1 Smartwatch", sku: "WCH-2024-PX1", category: "Electronics", brand: "SwiftLine Elite", uom: "Piece", price: "249.99", stock: 850, lowLimit: 100, status: "ACTIVE", image: null },
  { name: "AudioCore Pro Hub", sku: "AUD-8829-PRO", category: "Electronics", brand: "AudioTech Int.", uom: "Piece", price: "129.99", stock: 320, lowLimit: 50, status: "ACTIVE", image: null },
  { name: "Velocity Runners Gen 2", sku: "SHO-1011-VEL", category: "Footwear", brand: "SwiftLine Elite", uom: "Pair", price: "89.99", stock: 45, lowLimit: 50, status: "ACTIVE", image: null },
  { name: "LogisScan Pro XL", sku: "LOG-3342-XLP", category: "Hardware", brand: "OptiCore Tech", uom: "Piece", price: "459.00", stock: 0, lowLimit: 10, status: "INACTIVE", image: null },
];

const initialCategories = [
  { name: "Electronics", description: "Consumer and industrial electronics.", status: "Active", linkedProducts: 2 },
  { name: "Footwear", description: "Athletic and formal footwear.", status: "Active", linkedProducts: 1 },
  { name: "Hardware", description: "Tools and mechanical hardware.", status: "Active", linkedProducts: 1 },
  { name: "Apparel", description: "Clothing and textile goods.", status: "Inactive", linkedProducts: 0 },
];

const initialBrands = [
  { name: "SwiftLine Elite", website: "https://swiftline-elite.com", origin: "Germany", status: "Active", linkedProducts: 2 },
  { name: "AudioTech Int.", website: "https://audiotech.com", origin: "South Korea", status: "Active", linkedProducts: 1 },
  { name: "OptiCore Tech", website: "https://opticore.com", origin: "United States", status: "Active", linkedProducts: 1 },
];

const initialUnits = [
  { name: "Piece", abbreviation: "pc", status: "Active", linkedProducts: 3 },
  { name: "Pair", abbreviation: "pr", status: "Active", linkedProducts: 1 },
  { name: "Box", abbreviation: "bx", status: "Active", linkedProducts: 0 },
  { name: "Kilogram", abbreviation: "kg", status: "Active", linkedProducts: 0 },
];

/* ---------- Module tabs ---------- */
function ProductManagementTabs({ active, onChange }) {
  const tabs = [
    { key: "catalog", label: "Product Catalog" },
    { key: "categories", label: "Categories" },
    { key: "brands", label: "Brands" },
    { key: "uom", label: "Units of Measure" },
  ];
  return <TabGroup tabs={tabs} active={active} onChange={onChange} />;
}

/* ============================================================
   CATALOG TAB — Product Catalog (getAllProduct / getProductByName)
   ============================================================ */
function ProductStats({ products }) {
  const inStock = products.filter((p) => p.stock > p.lowLimit).length;
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= p.lowLimit).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;

  const cards = [
    { label: "Total Products", value: products.length },
    { label: "In Stock", value: inStock, tone: "text-emerald-600" },
    { label: "Low Stock", value: lowStock, tone: "text-amber-600" },
    { label: "Out of Stock", value: outOfStock, tone: "text-red-500" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
      {cards.map((c) => (
        <Card key={c.label}>
          <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">{c.label}</p>
          <p className={`text-2xl font-bold mt-2 ${c.tone || "text-gray-900"}`}>{c.value}</p>
        </Card>
      ))}
    </div>
  );
}

function ProductModal({ product, categories, brands, units, onClose, onSave }) {
  const isEdit = !!product;
  const fileInputRef = useRef(null);
  const [name, setName] = useState(product?.name || "");
  const [category, setCategory] = useState(product?.category || "");
  const [brand, setBrand] = useState(product?.brand || "");
  const [uom, setUom] = useState(product?.uom || "");
  const [price, setPrice] = useState(product?.price || "");
  const [stock, setStock] = useState(product?.stock ?? "");
  const [lowLimit, setLowLimit] = useState(product?.lowLimit ?? "");
  const [active, setActive] = useState(product ? product.status === "ACTIVE" : true);
  const [imagePreview, setImagePreview] = useState(product?.image || null);
  const [modalStatus, setModalStatus] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!name.trim() || !category) {
      setModalStatus("error");
      return;
    }
    onSave({
      ...product,
      name,
      sku: product?.sku || `SKU-${Math.floor(Math.random() * 90000 + 10000)}`,
      category, brand, uom,
      price: price || "0.00",
      stock: Number(stock) || 0,
      lowLimit: Number(lowLimit) || 0,
      status: active ? "ACTIVE" : "INACTIVE",
      image: imagePreview,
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
        title={isEdit ? "Edit Product" : "Add New Product"}
        subtitle={isEdit ? `SKU: ${product.sku}` : "Register a new item in the warehouse catalog."}
        onClose={onClose}
        footer={
          <>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave}>{isEdit ? "Save Changes" : "Save Product"}</Button>
          </>
        }
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-16 h-16 rounded-md bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
            {imagePreview ? <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" /> : <Package size={22} className="text-gray-300" />}
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
          <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 text-xs font-semibold text-blue-900 hover:underline">
            <Upload size={14} />
            {imagePreview ? "Change Image" : "Upload Image"}
          </button>
        </div>

        <div className="space-y-4">
          <FormField label="Product Name">
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Wireless Industrial Sensor" className={inputClass} />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Category">
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${inputClass} text-gray-600`}>
                <option value="">Select Category</option>
                {categories.map((c) => <option key={c.name}>{c.name}</option>)}
              </select>
            </FormField>
            <FormField label="Brand">
              <select value={brand} onChange={(e) => setBrand(e.target.value)} className={`${inputClass} text-gray-600`}>
                <option value="">Select Brand</option>
                {brands.map((b) => <option key={b.name}>{b.name}</option>)}
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Unit of Measure">
              <select value={uom} onChange={(e) => setUom(e.target.value)} className={`${inputClass} text-gray-600`}>
                <option value="">Select Unit</option>
                {units.map((u) => <option key={u.name}>{u.name}</option>)}
              </select>
            </FormField>
            {isEdit && (
              <FormField label="SKU Code">
                <input type="text" value={product.sku} disabled className={disabledInputClass} />
              </FormField>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <FormField label="Price (USD)">
              <input type="text" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" className={inputClass} />
            </FormField>
            <FormField label="Stock (Units)">
              <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="0" className={inputClass} />
            </FormField>
            <FormField label="Low Stock Limit">
              <input type="number" value={lowLimit} onChange={(e) => setLowLimit(e.target.value)} placeholder="0" className={inputClass} />
            </FormField>
          </div>

          <div className="flex items-center justify-between border-t border-gray-100 pt-4">
            <div>
              <p className="text-sm font-semibold text-gray-800">Active Status</p>
              <p className="text-xs text-gray-400">Inactive products are hidden from stock operations</p>
            </div>
            <Toggle checked={active} onChange={setActive} />
          </div>
        </div>
      </Modal>

      <ResultModal
        status={modalStatus}
        title="Product Saved"
        successMessage={isEdit ? "The product changes have been saved." : "The new product has been added to the catalog."}
        errorMessage="Please enter a product name and select a category before saving."
        onClose={handleCloseResult}
      />
    </>
  );
}

function DeleteProductModal({ product, onClose, onConfirm }) {
  return (
    <Modal
      title="Confirm Deletion"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" icon={Trash2} onClick={() => { onConfirm(product); onClose(); }}>Delete Product</Button>
        </>
      }
    >
      <div className="text-center">
        <div className="w-14 h-14 rounded-full bg-red-100 mx-auto flex items-center justify-center mb-4">
          <AlertTriangle className="text-red-500" size={26} />
        </div>
        <p className="text-sm text-gray-500">
          Are you sure you want to delete <span className="font-semibold text-gray-800">{product.name}</span>?
          This action cannot be undone and will remove all associated stock data.
        </p>
        <div className="bg-gray-50 rounded-lg p-3 mt-4 text-left text-xs text-gray-500">
          SKU: <span className="font-semibold text-gray-700">{product.sku}</span>
        </div>
      </div>
    </Modal>
  );
}

function CatalogTab({ categories, brands, units }) {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [modalProduct, setModalProduct] = useState(null);
  const [deleteProduct, setDeleteProduct] = useState(null);

  const filtered = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !category || p.category === category;
    const matchesStatus = !status || p.status === status;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleSave = (data) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.sku === data.sku);
      return exists ? prev.map((p) => (p.sku === data.sku ? data : p)) : [...prev, data];
    });
  };

  const handleDelete = (product) => setProducts((prev) => prev.filter((p) => p.sku !== product.sku));

  const stockTone = (p) => (p.stock === 0 ? "danger" : p.stock <= p.lowLimit ? "warning" : "success");
  const stockLabel = (p) => (p.stock === 0 ? "OUT OF STOCK" : p.stock <= p.lowLimit ? "LOW STOCK" : "IN STOCK");

  const columns = [
    {
      key: "product", label: "Product",
      render: (p) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
            {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" /> : <Package size={16} className="text-gray-300" />}
          </div>
          <div>
            <p className="font-semibold text-gray-800 whitespace-nowrap">{p.name}</p>
            <p className="text-xs text-gray-400">{p.sku}</p>
          </div>
        </div>
      ),
    },
    { key: "category", label: "Category" },
    { key: "brand", label: "Brand" },
    { key: "uom", label: "UoM" },
    { key: "price", label: "Price", render: (p) => <span className="font-semibold">${p.price}</span> },
    { key: "stock", label: "Stock", render: (p) => <span><span className="font-semibold text-gray-800">{p.stock}</span> <span className="text-xs text-gray-400">units</span></span> },
    { key: "stockStatus", label: "Stock Status", render: (p) => <Badge tone={stockTone(p)}>{stockLabel(p)}</Badge> },
    { key: "status", label: "Status", render: (p) => <Badge tone={p.status === "ACTIVE" ? "success" : "neutral"}>{p.status}</Badge> },
    {
      key: "actions", label: "Actions",
      render: (p) => (
        <div className="flex items-center gap-3">
          <button onClick={() => setModalProduct(p)} className="text-blue-900 hover:text-blue-700" title="Edit"><Pencil size={15} /></button>
          <button onClick={() => setDeleteProduct(p)} className="text-red-500 hover:text-red-600" title="Delete"><Trash2 size={15} /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Product Catalog</h3>
          <p className="text-sm text-gray-500">Search, view, and manage all products in the system.</p>
        </div>
        <Button icon={Plus} onClick={() => setModalProduct("create")}>Add Product</Button>
      </div>

      <ProductStats products={products} />

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by SKU or product name..." className="w-full border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5" />
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c.name}>{c.name}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="border border-gray-300 rounded-md text-sm px-3 py-2.5 text-gray-600">
            <option value="">All Statuses</option>
            <option>ACTIVE</option>
            <option>INACTIVE</option>
          </select>
        </div>
      </Card>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey="sku"
        emptyText="No products match your filters."
        footer={<p className="text-xs text-gray-500">Showing {filtered.length} of {products.length} products</p>}
      />

      {modalProduct && (
        <ProductModal
          product={modalProduct === "create" ? null : modalProduct}
          categories={categories} brands={brands} units={units}
          onClose={() => setModalProduct(null)}
          onSave={handleSave}
        />
      )}

      {deleteProduct && (
        <DeleteProductModal product={deleteProduct} onClose={() => setDeleteProduct(null)} onConfirm={handleDelete} />
      )}
    </div>
  );
}

/* ============================================================
   Shared: generic taxonomy modal (used by Category / Brand / UoM)
   ============================================================ */
function TaxonomyModal({ kind, item, extraFields, onClose, onSave }) {
  const isEdit = !!item;
  const [name, setName] = useState(item?.name || "");
  const [fieldValues, setFieldValues] = useState(
    Object.fromEntries((extraFields || []).map((f) => [f.key, item?.[f.key] || ""]))
  );
  const [active, setActive] = useState((item?.status || "Active") === "Active");
  const [modalStatus, setModalStatus] = useState(null);

  const handleSave = () => {
    if (!name.trim()) {
      setModalStatus("error");
      return;
    }
    onSave({ ...item, name, ...fieldValues, status: active ? "Active" : "Inactive" });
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
        title={isEdit ? item.name : `Add ${kind}`}
        onClose={onClose}
        footer={
          <>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave}>{isEdit ? "Save Changes" : `Save ${kind}`}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label={`${kind} Name`}>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </FormField>

          {(extraFields || []).map((f) =>
            f.type === "textarea" ? (
              <FormField key={f.key} label={f.label}>
                <textarea
                  value={fieldValues[f.key]}
                  onChange={(e) => setFieldValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  rows={3}
                  className={`${inputClass} resize-none`}
                />
              </FormField>
            ) : (
              <FormField key={f.key} label={f.label}>
                <input
                  type="text"
                  value={fieldValues[f.key]}
                  onChange={(e) => setFieldValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  className={inputClass}
                />
              </FormField>
            )
          )}

          <div className="flex items-center justify-between border-t border-gray-100 pt-4">
            <div>
              <p className="text-sm font-semibold text-gray-800">Status</p>
              <p className="text-xs text-gray-400">Set operational visibility</p>
            </div>
            <Toggle checked={active} onChange={setActive} />
          </div>

          {isEdit && (
            <div className="flex items-center justify-between text-sm border-t border-gray-100 pt-3">
              <span className="text-gray-500">Linked Products</span>
              <span className="font-semibold text-gray-800">{item.linkedProducts || 0}</span>
            </div>
          )}
        </div>
      </Modal>

      <ResultModal
        status={modalStatus}
        title={`${kind} Saved`}
        successMessage={isEdit ? `The ${kind.toLowerCase()} changes have been saved.` : `The new ${kind.toLowerCase()} has been added.`}
        errorMessage={`Please enter a ${kind.toLowerCase()} name before saving.`}
        onClose={handleCloseResult}
      />
    </>
  );
}

function DeleteTaxonomyModal({ kind, item, onClose, onConfirm }) {
  return (
    <Modal
      title="Confirm Deletion"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" icon={Trash2} onClick={() => { onConfirm(item); onClose(); }}>Delete {kind}</Button>
        </>
      }
    >
      <div className="text-center">
        <div className="w-14 h-14 rounded-full bg-red-100 mx-auto flex items-center justify-center mb-4">
          <AlertTriangle className="text-red-500" size={26} />
        </div>
        <p className="text-sm text-gray-500">
          Are you sure you want to delete <span className="font-semibold text-gray-800">{item.name}</span>?
          {item.linkedProducts > 0 && ` ${item.linkedProducts} linked product(s) will be marked as unassigned.`}
        </p>
      </div>
    </Modal>
  );
}

/* ============================================================
   CATEGORIES TAB (addCategory / editCategory / deleteCategory)
   ============================================================ */
function CategoriesTab({ categories, setCategories }) {
  const [search, setSearch] = useState("");
  const [modalItem, setModalItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);

  const filtered = categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  const columns = [
    { key: "name", label: "Category Name", render: (c) => <span className="font-semibold text-gray-800 flex items-center gap-2"><Layers size={14} className="text-blue-900" />{c.name}</span> },
    { key: "description", label: "Description", render: (c) => <span className="text-gray-500">{c.description || "--"}</span> },
    { key: "linkedProducts", label: "Products" },
    { key: "status", label: "Status", render: (c) => <Badge tone={c.status === "Active" ? "success" : "neutral"}>{c.status}</Badge> },
    {
      key: "actions", label: "Actions",
      render: (c) => (
        <div className="flex items-center gap-3">
          <button onClick={() => setModalItem(c)} className="text-blue-900 hover:text-blue-700"><Pencil size={15} /></button>
          <button onClick={() => setDeleteItem(c)} className="text-red-500 hover:text-red-600"><Trash2 size={15} /></button>
        </div>
      ),
    },
  ];

  const handleSave = (data) => {
    setCategories((prev) => {
      const exists = prev.some((c) => c.name === modalItem?.name && modalItem !== "create");
      return exists ? prev.map((c) => (c.name === modalItem.name ? { ...c, ...data } : c)) : [...prev, { linkedProducts: 0, ...data }];
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Category Management</h3>
          <p className="text-sm text-gray-500">Organize products into logical categories.</p>
        </div>
        <Button icon={Plus} onClick={() => setModalItem("create")}>Add Category</Button>
      </div>

      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search categories..." className="w-full sm:w-72 border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5" />
      </div>

      <DataTable columns={columns} rows={filtered} rowKey="name" emptyText="No categories found." />

      {modalItem && (
        <TaxonomyModal
          kind="Category"
          item={modalItem === "create" ? null : modalItem}
          extraFields={[{ key: "description", label: "Description", type: "textarea" }]}
          onClose={() => setModalItem(null)}
          onSave={handleSave}
        />
      )}
      {deleteItem && (
        <DeleteTaxonomyModal
          kind="Category"
          item={deleteItem}
          onClose={() => setDeleteItem(null)}
          onConfirm={(item) => setCategories((prev) => prev.filter((c) => c.name !== item.name))}
        />
      )}
    </div>
  );
}

/* ============================================================
   BRANDS TAB (addBrand / editBrand / deleteBrand)
   ============================================================ */
function BrandsTab({ brands, setBrands }) {
  const [search, setSearch] = useState("");
  const [modalItem, setModalItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);

  const filtered = brands.filter((b) => b.name.toLowerCase().includes(search.toLowerCase()));

  const columns = [
    { key: "name", label: "Brand Name", render: (b) => <span className="font-semibold text-gray-800 flex items-center gap-2"><Tag size={14} className="text-blue-900" />{b.name}</span> },
    { key: "website", label: "Website", render: (b) => <span className="text-gray-500">{b.website || "--"}</span> },
    { key: "origin", label: "Origin" },
    { key: "linkedProducts", label: "Products" },
    { key: "status", label: "Status", render: (b) => <Badge tone={b.status === "Active" ? "success" : "neutral"}>{b.status}</Badge> },
    {
      key: "actions", label: "Actions",
      render: (b) => (
        <div className="flex items-center gap-3">
          <button onClick={() => setModalItem(b)} className="text-blue-900 hover:text-blue-700"><Pencil size={15} /></button>
          <button onClick={() => setDeleteItem(b)} className="text-red-500 hover:text-red-600"><Trash2 size={15} /></button>
        </div>
      ),
    },
  ];

  const handleSave = (data) => {
    setBrands((prev) => {
      const exists = prev.some((b) => b.name === modalItem?.name && modalItem !== "create");
      return exists ? prev.map((b) => (b.name === modalItem.name ? { ...b, ...data } : b)) : [...prev, { linkedProducts: 0, ...data }];
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Brand Management</h3>
          <p className="text-sm text-gray-500">Manage manufacturer and supplier brand partners.</p>
        </div>
        <Button icon={Plus} onClick={() => setModalItem("create")}>Add Brand</Button>
      </div>

      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search brands..." className="w-full sm:w-72 border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5" />
      </div>

      <DataTable columns={columns} rows={filtered} rowKey="name" emptyText="No brands found." />

      {modalItem && (
        <TaxonomyModal
          kind="Brand"
          item={modalItem === "create" ? null : modalItem}
          extraFields={[
            { key: "website", label: "Website URL", placeholder: "https://example.com" },
            { key: "origin", label: "Origin Country", placeholder: "e.g. Germany" },
          ]}
          onClose={() => setModalItem(null)}
          onSave={handleSave}
        />
      )}
      {deleteItem && (
        <DeleteTaxonomyModal
          kind="Brand"
          item={deleteItem}
          onClose={() => setDeleteItem(null)}
          onConfirm={(item) => setBrands((prev) => prev.filter((b) => b.name !== item.name))}
        />
      )}
    </div>
  );
}

/* ============================================================
   UNITS OF MEASURE TAB (addUnit / editUnit / deleteUnit)
   ============================================================ */
function UomTab({ units, setUnits }) {
  const [search, setSearch] = useState("");
  const [modalItem, setModalItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);

  const filtered = units.filter((u) => u.name.toLowerCase().includes(search.toLowerCase()));

  const columns = [
    { key: "name", label: "Unit Name", render: (u) => <span className="font-semibold text-gray-800 flex items-center gap-2"><Ruler size={14} className="text-blue-900" />{u.name}</span> },
    { key: "abbreviation", label: "Abbreviation", render: (u) => <span className="text-gray-500 uppercase">{u.abbreviation}</span> },
    { key: "linkedProducts", label: "Products" },
    { key: "status", label: "Status", render: (u) => <Badge tone={u.status === "Active" ? "success" : "neutral"}>{u.status}</Badge> },
    {
      key: "actions", label: "Actions",
      render: (u) => (
        <div className="flex items-center gap-3">
          <button onClick={() => setModalItem(u)} className="text-blue-900 hover:text-blue-700"><Pencil size={15} /></button>
          <button onClick={() => setDeleteItem(u)} className="text-red-500 hover:text-red-600"><Trash2 size={15} /></button>
        </div>
      ),
    },
  ];

  const handleSave = (data) => {
    setUnits((prev) => {
      const exists = prev.some((u) => u.name === modalItem?.name && modalItem !== "create");
      return exists ? prev.map((u) => (u.name === modalItem.name ? { ...u, ...data } : u)) : [...prev, { linkedProducts: 0, ...data }];
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Units of Measure</h3>
          <p className="text-sm text-gray-500">Define how product quantities are counted and displayed.</p>
        </div>
        <Button icon={Plus} onClick={() => setModalItem("create")}>Add Unit</Button>
      </div>

      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search units..." className="w-full sm:w-72 border border-gray-300 rounded-md text-sm pl-9 pr-3 py-2.5" />
      </div>

      <DataTable columns={columns} rows={filtered} rowKey="name" emptyText="No units found." />

      {modalItem && (
        <TaxonomyModal
          kind="Unit"
          item={modalItem === "create" ? null : modalItem}
          extraFields={[{ key: "abbreviation", label: "Abbreviation", placeholder: "e.g. pc, kg, box" }]}
          onClose={() => setModalItem(null)}
          onSave={handleSave}
        />
      )}
      {deleteItem && (
        <DeleteTaxonomyModal
          kind="Unit"
          item={deleteItem}
          onClose={() => setDeleteItem(null)}
          onConfirm={(item) => setUnits((prev) => prev.filter((u) => u.name !== item.name))}
        />
      )}
    </div>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function ProductManagement() {
  const [activeTab, setActiveTab] = useState("catalog");
  const [categories, setCategories] = useState(initialCategories);
  const [brands, setBrands] = useState(initialBrands);
  const [units, setUnits] = useState(initialUnits);

  return (
    <>
      <PageHeader title="Product Management" subtitle="Manage products, categories, brands, and units of measure." />

      <ProductManagementTabs active={activeTab} onChange={setActiveTab} />

      {activeTab === "catalog" && <CatalogTab categories={categories} brands={brands} units={units} />}
      {activeTab === "categories" && <CategoriesTab categories={categories} setCategories={setCategories} />}
      {activeTab === "brands" && <BrandsTab brands={brands} setBrands={setBrands} />}
      {activeTab === "uom" && <UomTab units={units} setUnits={setUnits} />}
    </>
  );
}