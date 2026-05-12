"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteProduct = exports.updateProduct = exports.createProduct = exports.getProduct = exports.getProducts = void 0;
const prisma_1 = __importDefault(require("../utils/prisma"));
const getProducts = async (req, res) => {
    const { categoryId, featured } = req.query;
    try {
        const products = await prisma_1.default.product.findMany({
            where: {
                ...(categoryId ? { categoryId: String(categoryId) } : {}),
                ...(featured === 'true' ? { featured: true } : {}),
            },
            include: { category: true },
        });
        res.json(products);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching products' });
    }
};
exports.getProducts = getProducts;
const getProduct = async (req, res) => {
    const { id } = req.params;
    try {
        const product = await prisma_1.default.product.findUnique({
            where: { id: String(id) },
            include: { category: true },
        });
        if (!product)
            return res.status(404).json({ message: 'Product not found' });
        res.json(product);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching product' });
    }
};
exports.getProduct = getProduct;
const createProduct = async (req, res) => {
    const { nameMk, nameSq, descriptionMk, descriptionSq, priceMk, discountPrice, images, stock, variants, categoryId, featured, } = req.body;
    try {
        const product = await prisma_1.default.product.create({
            data: {
                nameMk,
                nameSq,
                descriptionMk,
                descriptionSq,
                priceMk: parseFloat(priceMk),
                discountPrice: discountPrice ? parseFloat(discountPrice) : null,
                images,
                stock: parseInt(stock),
                variants,
                categoryId,
                featured: featured === 'true' || featured === true,
            },
        });
        res.status(201).json(product);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating product' });
    }
};
exports.createProduct = createProduct;
const updateProduct = async (req, res) => {
    const { id } = req.params;
    const data = req.body;
    if (data.priceMk)
        data.priceMk = parseFloat(data.priceMk);
    if (data.discountPrice)
        data.discountPrice = parseFloat(data.discountPrice);
    if (data.stock)
        data.stock = parseInt(data.stock);
    if (data.featured !== undefined)
        data.featured = data.featured === 'true' || data.featured === true;
    try {
        const product = await prisma_1.default.product.update({
            where: { id: String(id) },
            data,
        });
        res.json(product);
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating product' });
    }
};
exports.updateProduct = updateProduct;
const deleteProduct = async (req, res) => {
    const { id } = req.params;
    try {
        await prisma_1.default.product.delete({ where: { id: String(id) } });
        res.json({ message: 'Product deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error deleting product' });
    }
};
exports.deleteProduct = deleteProduct;
