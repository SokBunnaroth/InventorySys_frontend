import React, { useEffect, useState, useRef } from "react";
import { Plus, Eye, Pencil, Trash2, Package, Upload } from "lucide-react";
import {
  PageHeader,
  Card,
  Badge,
  Button,
  TabGroup,
  DataTable,
  Modal,
  FormField,
  Toggle,
  ResultModal,
  FilterBar,
  DeleteConfirmModal,
  inputClass,
  disabledInputClass,
} from "../components/ui";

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
   TAB 1 — Product Catalog  → API: /api/products
   ============================================================ */
function ProductModal({
  product,
  categories,
  brands,
  units,
  readOnly,
  onClose,
  onSave,
}) {
  const isEdit = !!product;
  const fileRef = useRef(null);
  const [name, setName] = useState(product?.name || "");
  const [category, setCategory] = useState(product?.category || "");
  const [brand, setBrand] = useState(product?.brand || "");
  const [uom, setUom] = useState(product?.uom || "");
  const [price, setPrice] = useState(product?.price || "");
  const [stock, setStock] = useState(product?.stock ?? "");
  const [lowLimit, setLowLimit] = useState(product?.lowLimit ?? "");
  const [active, setActive] = useState(
    product ? product.status === "ACTIVE" : true,
  );
  const [image, setImage] = useState(product?.image || null);
  const [modalStatus, setModalStatus] = useState(null);

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!name.trim() || !category) return setModalStatus("error");
    onSave({
      ...product,
      name,
      sku: product?.sku || `SKU-${Math.floor(Math.random() * 90000 + 10000)}`,
      category,
      brand,
      uom,
      price: price || "0.00",
      stock: Number(stock) || 0,
      lowLimit: Number(lowLimit) || 0,
      status: active ? "ACTIVE" : "INACTIVE",
      image,
    });
    setModalStatus("success");
  };

  return (
    <>
      <Modal
        title={
          readOnly
            ? "Product Details"
            : isEdit
              ? "Edit Product"
              : "Add New Product"
        }
        subtitle={
          isEdit || readOnly
            ? `SKU: ${product.sku}`
            : "Register a new item in the warehouse catalog."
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
                {isEdit ? "Save Changes" : "Save Product"}
              </Button>
            </>
          )
        }
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-16 h-16 rounded-md bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
            {image ? (
              <img src={image} alt="" className="w-full h-full object-cover" />
            ) : (
              <Package size={22} className="text-gray-300" />
            )}
          </div>
          {!readOnly && (
            <>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleImage}
                className="hidden"
              />
              <button
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-2 text-xs font-semibold text-blue-900 hover:underline"
              >
                <Upload size={14} />
                {image ? "Change Image" : "Upload Image"}
              </button>
            </>
          )}
        </div>

        <div className="space-y-4">
          <FormField label="Product Name">
            {readOnly ? (
              <p className="text-sm font-semibold text-gray-800">{name}</p>
            ) : (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            )}
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Category">
              {readOnly ? (
                <p className="text-sm text-gray-700">{category}</p>
              ) : (
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={`${inputClass} text-gray-600`}
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.category_id} value={c.category_name}>
                      {c.category_name}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
            <FormField label="Brand">
              {readOnly ? (
                <p className="text-sm text-gray-700">{brand || "--"}</p>
              ) : (
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className={`${inputClass} text-gray-600`}
                >
                  <option value="">Select Brand</option>
                  {brands.map((b) => (
                    <option key={b.brand_id} value={b.brand_name}>
                      {b.brand_name}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Unit of Measure">
              {readOnly ? (
                <p className="text-sm text-gray-700">{uom || "--"}</p>
              ) : (
                <select
                  value={uom}
                  onChange={(e) => setUom(e.target.value)}
                  className={`${inputClass} text-gray-600`}
                >
                  <option value="">Select Unit</option>
                  {units.map((u) => (
                    <option key={u.unit_id} value={u.unit_name}>
                      {u.unit_name}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
            <FormField label="SKU Code">
              <input
                type="text"
                value={product?.sku || ""}
                disabled
                className={disabledInputClass}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <FormField label="Price (USD)">
              {readOnly ? (
                <p className="text-sm font-semibold text-gray-800">${price}</p>
              ) : (
                <input
                  type="text"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  className={inputClass}
                />
              )}
            </FormField>
            <FormField label="Stock">
              {readOnly ? (
                <p className="text-sm font-semibold text-gray-800">
                  {stock} units
                </p>
              ) : (
                <input
                  type="number"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="0"
                  className={inputClass}
                />
              )}
            </FormField>
            <FormField label="Low Stock Limit">
              {readOnly ? (
                <p className="text-sm text-gray-700">{lowLimit}</p>
              ) : (
                <input
                  type="number"
                  value={lowLimit}
                  onChange={(e) => setLowLimit(e.target.value)}
                  placeholder="0"
                  className={inputClass}
                />
              )}
            </FormField>
          </div>

          <div className="flex items-center justify-between border-t border-gray-100 pt-4">
            <div>
              <p className="text-sm font-semibold text-gray-800">
                Active Status
              </p>
              <p className="text-xs text-gray-400">
                Inactive products are hidden from stock operations
              </p>
            </div>
            {readOnly ? (
              <Badge tone={active ? "success" : "neutral"}>
                {active ? "ACTIVE" : "INACTIVE"}
              </Badge>
            ) : (
              <Toggle checked={active} onChange={setActive} />
            )}
          </div>
        </div>
      </Modal>

      {!readOnly && (
        <ResultModal
          status={modalStatus}
          title="Product Saved"
          successMessage="Saved successfully."
          errorMessage="Enter a product name and select a category."
          onClose={() => {
            setModalStatus(null);
            if (modalStatus === "success") onClose();
          }}
        />
      )}
    </>
  );
}

function CatalogTab({ categories, brands, units }) {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [modal, setModal] = useState(null);
  const [deleteProduct, setDeleteProduct] = useState(null);

  // Fetch Products ពី http://localhost/product.php
  useEffect(() => {
    fetch("http://localhost/product.php")
      .then((res) => {
        if (!res.ok) throw new Error("Network response was not ok");
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) return;
        const mappedProducts = data.map((p) => {
          const matchedCategory =
            categories.find((c) => c.category_id === p.category_id)
              ?.category_name || "";
          const matchedBrand =
            brands.find((b) => b.brand_id === p.brand_id)?.brand_name || "";
          const matchedUnit =
            units.find((u) => u.unit_id === p.unit_id)?.unit_name || "";

          return {
            ...p,
            name: p.product_name,
            sku: p.product_code,
            price: Number(p.selling_price || 0),
            stock: Number(p.stock || 0), // បំលែង stock ជា Number យ៉ាងច្បាស់លាស់
            lowLimit: Number(p.minimum_stock || 0), // បំលែង minimum_stock ជា Number
            category: matchedCategory,
            brand: matchedBrand,
            uom: matchedUnit,
            status: p.status ? p.status.toUpperCase() : "ACTIVE",
          };
        });
        setProducts(mappedProducts);
      })
      .catch((err) => console.error("Failed to load products:", err));
  }, [categories, brands, units]);

  const filtered = products.filter(
    (p) =>
      (p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase())) &&
      (!category || p.category === category) &&
      (!status || p.status === status),
  );

  const handleSave = (data) => {
    const payload = {
      product_name: data.name,
      product_code: data.sku,
      selling_price: data.price,
      cost_price: data.cost_price || "0.00",
      stock: Number(data.stock || 0), // បញ្ជូនតម្លៃ stock ទៅកាន់ API
      minimum_stock: Number(data.lowLimit || 0),
      status: data.status,
      category_id:
        categories.find((c) => c.category_name === data.category)
          ?.category_id || null,
      brand_id:
        brands.find((b) => b.brand_name === data.brand)?.brand_id || null,
      unit_id: units.find((u) => u.unit_name === data.uom)?.unit_id || null,
      description: data.description || "",
      barcode: data.barcode || "9170275171413",
    };

    const isEdit = products.some((p) => p.sku === data.sku);
    const method = isEdit ? "PUT" : "POST";
    const url = isEdit
      ? `http://localhost/product.php?id=${data.product_id}`
      : "http://localhost/product.php";

    fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then(() => {
        window.location.reload();
      })
      .catch((err) => console.error("Failed to save product:", err));
  };

  const handleDeleteConfirm = () => {
    fetch(`http://localhost/product.php?id=${deleteProduct.product_id}`, {
      method: "DELETE",
    })
      .then((res) => res.json())
      .then(() => {
        setProducts((prev) =>
          prev.filter((p) => p.product_id !== deleteProduct.product_id),
        );
        setDeleteProduct(null);
      })
      .catch((err) => console.error("Failed to delete product:", err));
  };

  const stockTone = (p) =>
    p.stock === 0 ? "danger" : p.stock <= p.lowLimit ? "warning" : "success";
  const stockLabel = (p) =>
    p.stock === 0
      ? "OUT OF STOCK"
      : p.stock <= p.lowLimit
        ? "LOW STOCK"
        : "IN STOCK";

  const columns = [
    {
      key: "product",
      label: "Product",
      render: (p) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
            {p.image ? (
              <img
                src={p.image}
                alt=""
                className="w-full h-full object-cover"
              />
            ) : (
              <Package size={16} className="text-gray-300" />
            )}
          </div>
          <div>
            <p className="font-semibold text-gray-800">{p.name}</p>
            <p className="text-xs text-gray-400">{p.sku}</p>
          </div>
        </div>
      ),
    },
    { key: "category", label: "Category" },
    { key: "brand", label: "Brand" },
    {
      key: "price",
      label: "Price",
      render: (p) => <span className="font-semibold">${p.price}</span>,
    },
    {
      key: "stock",
      label: "Stock Status",
      render: (p) => (
        <div className="flex flex-col gap-1">
          <span className="text-xs font-bold text-gray-700">
            Qty: {p.stock}
          </span>
          <Badge tone={stockTone(p)}>{stockLabel(p)}</Badge>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (p) => (
        <Badge tone={p.status === "ACTIVE" ? "success" : "neutral"}>
          {p.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (p) => (
        <div className="flex items-center gap-3">
          <button
            onClick={() => setModal({ mode: "view", product: p })}
            className="text-gray-500 hover:text-gray-700"
            title="View"
          >
            <Eye size={15} />
          </button>
          <button
            onClick={() => setModal({ mode: "edit", product: p })}
            className="text-blue-900 hover:text-blue-700"
            title="Edit"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => setDeleteProduct(p)}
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
        <h3 className="text-lg font-bold text-gray-900">Product Catalog</h3>
        <Button icon={Plus} onClick={() => setModal("create")}>
          Add Product
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
        <Card>
          <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
            Total Products
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {products.length}
          </p>
        </Card>
        <Card>
          <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
            In Stock
          </p>
          <p className="text-2xl font-bold text-emerald-600 mt-2">
            {products.filter((p) => p.stock > p.lowLimit).length}
          </p>
        </Card>
        <Card>
          <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
            Low Stock
          </p>
          <p className="text-2xl font-bold text-amber-600 mt-2">
            {
              products.filter((p) => p.stock > 0 && p.stock <= p.lowLimit)
                .length
            }
          </p>
        </Card>
        <Card>
          <p className="text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
            Out of Stock
          </p>
          <p className="text-2xl font-bold text-red-500 mt-2">
            {products.filter((p) => p.stock === 0).length}
          </p>
        </Card>
      </div>

      <FilterBar
        search={search}
        setSearch={setSearch}
        searchPlaceholder="Search by SKU or product name..."
        filters={[
          {
            label: "All Categories",
            value: category,
            onChange: setCategory,
            options: categories.map((c) => c.category_name),
          },
          {
            label: "All Statuses",
            value: status,
            onChange: setStatus,
            options: ["ACTIVE", "INACTIVE"],
          },
        ]}
      />

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey="sku"
        emptyText="No products match your filters."
        footer={
          <p className="text-xs text-gray-500">
            Showing {filtered.length} of {products.length} products
          </p>
        }
      />

      {modal && (
        <ProductModal
          product={modal === "create" ? null : modal.product}
          readOnly={modal !== "create" && modal.mode === "view"}
          categories={categories}
          brands={brands}
          units={units}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
      {deleteProduct && (
        <DeleteConfirmModal
          title="Delete Product"
          name={deleteProduct.name}
          onClose={() => setDeleteProduct(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  );
}

/* ============================================================
   Shared taxonomy tab (Categories / Brands / UoM use the same shape)
   ============================================================ */
function TaxonomyModal({ kind, item, extraFields, readOnly, onClose, onSave }) {
  const isEdit = !!item;
  const [name, setName] = useState(item?.name || "");
  const [fields, setFields] = useState(
    Object.fromEntries(
      (extraFields || []).map((f) => [f.key, item?.[f.key] || ""]),
    ),
  );
  const [active, setActive] = useState((item?.status || "Active") === "Active");
  const [modalStatus, setModalStatus] = useState(null);

  // កំណត់ URL ទៅតាមប្រភេទ (Category, Brand, Unit)
  const getEndpoint = () => {
    if (kind === "Category") return "http://localhost/category.php";
    if (kind === "Brand") return "http://localhost/brand.php";
    if (kind === "Unit") return "http://localhost/unit.php";
    return "";
  };

  const handleSave = () => {
    if (!name.trim()) return setModalStatus("error");

    const endpoint = getEndpoint();
    const idKey = `${kind.toLowerCase()}_id`;
    const method = isEdit ? "PUT" : "POST";
    const url = isEdit ? `${endpoint}?id=${item[idKey]}` : endpoint;

    // រៀបចំ Payload ឱ្យត្រូវជាមួយ Database Column
    let payload = {};
    if (kind === "Category") {
      payload = {
        category_name: name,
        description: fields.description || "",
      };
    } else if (kind === "Brand") {
      payload = {
        brand_name: name,
        website: fields.website || "",
        origin: fields.origin || "",
      };
    } else if (kind === "Unit") {
      payload = {
        unit_name: name,
        abbreviation: fields.abbreviation || "",
      };
    }

    // ធ្វើការ Fetch ទិន្នន័យទៅកាន់ Server PHP
    fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then(() => {
        onSave({
          ...item,
          name,
          ...fields,
          status: active ? "Active" : "Inactive",
        });
        setModalStatus("success");
      })
      .catch((err) => {
        console.error(`Failed to save ${kind}:`, err);
        setModalStatus("error");
      });
  };

  return (
    <>
      <Modal
        title={readOnly ? item.name : isEdit ? item.name : `Add ${kind}`}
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
                {isEdit ? "Save Changes" : `Save ${kind}`}
              </Button>
            </>
          )
        }
      >
        <div className="space-y-4">
          <FormField label={`${kind} Name`}>
            {readOnly ? (
              <p className="text-sm font-semibold text-gray-800">{name}</p>
            ) : (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            )}
          </FormField>
          {(extraFields || []).map((f) => (
            <FormField key={f.key} label={f.label}>
              {readOnly ? (
                <p className="text-sm text-gray-700">{fields[f.key] || "--"}</p>
              ) : f.type === "textarea" ? (
                <textarea
                  value={fields[f.key]}
                  onChange={(e) =>
                    setFields((p) => ({ ...p, [f.key]: e.target.value }))
                  }
                  rows={3}
                  className={`${inputClass} resize-none`}
                />
              ) : (
                <input
                  type="text"
                  value={fields[f.key]}
                  onChange={(e) =>
                    setFields((p) => ({ ...p, [f.key]: e.target.value }))
                  }
                  placeholder={f.placeholder}
                  className={inputClass}
                />
              )}
            </FormField>
          ))}
          <div className="flex items-center justify-between border-t border-gray-100 pt-4">
            <p className="text-sm font-semibold text-gray-800">Status</p>
            {readOnly ? (
              <Badge tone={active ? "success" : "neutral"}>
                {active ? "Active" : "Inactive"}
              </Badge>
            ) : (
              <Toggle checked={active} onChange={setActive} />
            )}
          </div>
        </div>
      </Modal>
      {!readOnly && (
        <ResultModal
          status={modalStatus}
          title={`${kind} Saved`}
          successMessage="Saved successfully."
          errorMessage={`Enter a ${kind.toLowerCase()} name.`}
          onClose={() => {
            setModalStatus(null);
            if (modalStatus === "success") {
              onClose();
              window.location.reload(); // Refresh ទិន្នន័យឡើងវិញពេលជោគជ័យ
            }
          }}
        />
      )}
    </>
  );
}

function TaxonomyTab({ kind, items, setItems, extraFields, iconLabel }) {
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);

  const filteredItems = (items || []).filter((item) => {
    const itemName =
      item?.name || item?.category_name || item?.brand_name || "";
    return itemName.toLowerCase().includes((search || "").toLowerCase());
  });

  const handleSave = (data) =>
    setItems((prev) => {
      const current =
        modal !== "create" && modal.mode === "edit" ? modal.item : null;
      const exists = current && prev.some((i) => i.name === current.name);
      return exists
        ? prev.map((i) => (i.name === current.name ? { ...i, ...data } : i))
        : [data, ...prev];
    });

  const columns = [
    {
      key: "name",
      label: `${kind} Name`,
      render: (i) => {
        // ទាញយកឈ្មោះអោយត្រូវតាមប្រភេទ (Category, Brand, ឬ Unit)
        const displayName =
          i.name || i.category_name || i.brand_name || i.unit_name || "--";
        return (
          <span className="font-semibold text-gray-800">{displayName}</span>
        );
      },
    },
    ...(extraFields || []).map((f) => ({
      key: f.key,
      label: f.label,
      render: (i) => <span className="text-gray-500">{i[f.key] || "--"}</span>,
    })),
    {
      key: "status",
      label: "Status",
      render: (i) => (
        <Badge tone={i.status === "Active" ? "success" : "neutral"}>
          {i.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (i) => (
        <div className="flex items-center gap-3">
          <button
            onClick={() => setModal({ mode: "view", item: i })}
            className="text-gray-500 hover:text-gray-700"
            title="View"
          >
            <Eye size={15} />
          </button>
          <button
            onClick={() => setModal({ mode: "edit", item: i })}
            className="text-blue-900 hover:text-blue-700"
            title="Edit"
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => setDeleteItem(i)}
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
        <h3 className="text-lg font-bold text-gray-900">{kind} Management</h3>
        <Button icon={Plus} onClick={() => setModal("create")}>
          Add {kind}
        </Button>
      </div>
      <FilterBar
        search={search}
        setSearch={setSearch}
        searchPlaceholder={`Search ${iconLabel}...`}
        filters={[]}
      />
      <DataTable
        columns={columns}
        rows={filteredItems} // <--- ដូរពី filtered មកជា filteredItems វិញ
        rowKey="name"
        emptyText={`No ${iconLabel} found.`}
      />
      {modal && (
        <TaxonomyModal
          kind={kind}
          item={modal === "create" ? null : modal.item}
          readOnly={modal !== "create" && modal.mode === "view"}
          extraFields={extraFields}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
      {deleteItem && (
        <DeleteConfirmModal
          title={`Delete ${kind}`}
          name={deleteItem.name}
          onClose={() => setDeleteItem(null)}
          onConfirm={() =>
            setItems((prev) => prev.filter((i) => i.name !== deleteItem.name))
          }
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
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [units, setUnits] = useState([]);

  // Fetch Categories, Brands, and Units ពី Server ផ្ទាល់
  useEffect(() => {
    fetch("http://localhost/category.php")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const mapped = data.map((c) => ({ ...c, name: c.category_name }));
          setCategories(mapped);
        }
      })
      .catch((err) => console.error("Failed to fetch categories:", err));

    fetch("http://localhost/brand.php")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const mapped = data.map((b) => ({ ...b, name: b.brand_name }));
          setBrands(mapped);
        }
      })
      .catch((err) => console.error("Failed to fetch brands:", err));

    fetch("http://localhost/unit.php")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const mapped = data.map((u) => ({ ...u, name: u.unit_name }));
          setUnits(mapped);
        }
      })
      .catch((err) => console.error("Failed to fetch units:", err));
  }, []);

  return (
    <>
      <PageHeader
        title="Product Management"
        subtitle="Manage products, categories, brands, and units of measure."
      />
      <ProductManagementTabs active={activeTab} onChange={setActiveTab} />

      {activeTab === "catalog" && (
        <CatalogTab categories={categories} brands={brands} units={units} />
      )}
      {activeTab === "categories" && (
        <TaxonomyTab
          kind="Category"
          items={categories}
          setItems={setCategories}
          extraFields={[
            { key: "description", label: "Description", type: "textarea" },
          ]}
          iconLabel="categories"
        />
      )}
      {activeTab === "brands" && (
        <TaxonomyTab
          kind="Brand"
          items={brands}
          setItems={setBrands}
          extraFields={[
            {
              key: "website",
              label: "Website URL",
              placeholder: "https://example.com",
            },
            {
              key: "origin",
              label: "Origin Country",
              placeholder: "e.g. Germany",
            },
          ]}
          iconLabel="brands"
        />
      )}
      {activeTab === "uom" && (
        <TaxonomyTab
          kind="Unit"
          items={units}
          setItems={setUnits}
          extraFields={[
            {
              key: "abbreviation",
              label: "Abbreviation",
              placeholder: "e.g. pc, kg, box",
            },
          ]}
          iconLabel="units"
        />
      )}
    </>
  );
}
