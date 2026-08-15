import axios from "axios";
import API from "./axios";
// GET all products
export const getProducts = async () => {
  const response = await API.get("/product.php");
  return response.data;
};

// POST create product
export const createProduct = async (productData) => {
  const response = await API.post("/product.php", productData);
  return response.data;
};

// PUT update product
export const updateProduct = async (productData) => {
  // Extract product_id (or id) from productData
  const id = productData.product_id || productData.id;

  // Send request to /product.php?id=YOUR_ID
  const response = await API.put(`/product.php?id=${id}`, productData);
  return response.data;
};
// DELETE product by product_id
export const deleteProductApi = async (productId) => {
  const response = await API.delete(`/product.php?id=${productId}`);
  return response.data;
};
// ==================== CATEGORIES ====================
export const getCategories = async () => {
  const res = await API.get("/category.php");
  return res.data;
};

export const createCategory = async (data) => {
  const res = await API.post("/category.php", data);
  return res.data;
};

export const updateCategory = async (id, data) => {
  // Pass ID in query param or include inside payload
  const res = await API.put(`/category.php?id=${id}`, {
    category_id: id,
    ...data,
  });
  return res.data;
};

export const deleteCategory = async (id) => {
  const res = await API.delete(`/category.php?id=${id}`);
  return res.data;
};

// ==================== BRANDS ====================
export const getBrands = async () => {
  const res = await API.get("/brand.php");
  return res.data;
};

export const createBrand = async (data) => {
  const res = await API.post("/brand.php", data);
  return res.data;
};

export const updateBrand = async (id, data) => {
  const res = await API.put(`/brand.php?id=${id}`, { brand_id: id, ...data });
  return res.data;
};

export const deleteBrand = async (id) => {
  const res = await API.delete(`/brand.php?id=${id}`);
  return res.data;
};

// ==================== UNITS ====================
export const getUnits = async () => {
  const res = await API.get("/unit.php");
  return res.data;
};

export const createUnit = async (data) => {
  const res = await API.post("/unit.php", data);
  return res.data;
};

export const updateUnit = async (id, data) => {
  const res = await API.put(`/unit.php?id=${id}`, { unit_id: id, ...data });
  return res.data;
};

export const deleteUnit = async (id) => {
  const res = await API.delete(`/unit.php?id=${id}`);
  return res.data;
};
