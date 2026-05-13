"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bulkUpdateProducts = exports.bulkDeleteProducts = exports.deleteProduct = exports.updateProduct = exports.createProduct = exports.getProduct = exports.getProducts = void 0;
const prisma_1 = __importDefault(require("../utils/prisma"));
const getProducts = async (req, res) => {
    const { categoryId, featured, page = '1', limit = '12', minPrice, maxPrice, saleOnly, inStockOnly, sizes, // Comma separated
    brands // Comma separated
     } = req.query;
    const p = parseInt(page);
    const l = parseInt(limit);
    const skip = (p - 1) * l;
    try {
        let categoryIds = [];
        if (categoryId) {
            // Fetch the category and all its subcategories recursively
            const category = await prisma_1.default.category.findUnique({
                where: { id: String(categoryId) },
                include: { children: { include: { children: true } } } // Support 3 levels
            });
            if (category) {
                categoryIds.push(category.id);
                category.children.forEach(child => {
                    categoryIds.push(child.id);
                    child.children?.forEach(subChild => {
                        categoryIds.push(subChild.id);
                    });
                });
            }
            else {
                categoryIds.push(String(categoryId));
            }
        }
        const where = {
            ...(categoryId ? { categoryId: { in: categoryIds } } : {}),
            ...(featured === 'true' ? { featured: true } : {}),
            ...(saleOnly === 'true' ? { NOT: { discountPrice: null } } : {}),
            ...(inStockOnly === 'true' ? { stock: { gt: 0 } } : {}),
            ...(minPrice || maxPrice ? {
                priceMk: {
                    ...(minPrice ? { gte: parseFloat(minPrice) } : {}),
                    ...(maxPrice ? { lte: parseFloat(maxPrice) } : {}),
                }
            } : {}),
        };
        // Advanced filtering for variants and brands (if provided)
        // Since variants is a JSON string in SQLite, we might need to filter in JS or use complex SQL
        // For now, let's keep it simple and filter basic fields. 
        // If sizes/brands are provided, we'll fetch all and filter in JS for accurate results 
        // OR we can use multiple OR/AND conditions if the schema allows.
        const [allProducts, total] = await Promise.all([
            prisma_1.default.product.findMany({
                where,
                include: { category: true },
                orderBy: { createdAt: 'desc' },
            }),
            prisma_1.default.product.count({ where }),
        ]);
        let filtered = allProducts;
        // Client-side filtering for complex fields (JSON variants and string matching brands)
        if (sizes) {
            const sizeList = sizes.split(',');
            filtered = filtered.filter(p => {
                if (!p.variants)
                    return false;
                try {
                    const v = JSON.parse(p.variants);
                    return v.sizes && v.sizes.some((s) => sizeList.includes(s));
                }
                catch (e) {
                    return false;
                }
            });
        }
        if (brands) {
            const brandList = brands.split(',').map(b => b.toLowerCase());
            filtered = filtered.filter(p => brandList.some(brand => p.nameMk.toLowerCase().includes(brand)));
        }
        const paginatedProducts = filtered.slice(skip, skip + l);
        res.json({
            products: paginatedProducts,
            pagination: {
                total: filtered.length,
                page: p,
                limit: l,
                totalPages: Math.ceil(filtered.length / l),
            },
        });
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
const bulkDeleteProducts = async (req, res) => {
    const { ids } = req.body;
    try {
        await prisma_1.default.product.deleteMany({
            where: { id: { in: ids } }
        });
        res.json({ message: 'Products deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error deleting products' });
    }
};
exports.bulkDeleteProducts = bulkDeleteProducts;
const bulkUpdateProducts = async (req, res) => {
    const { ids, data } = req.body;
    try {
        if (data.priceMk)
            data.priceMk = parseFloat(data.priceMk);
        if (data.discountPrice !== undefined)
            data.discountPrice = data.discountPrice ? parseFloat(data.discountPrice) : null;
        if (data.stock)
            data.stock = parseInt(data.stock);
        if (data.featured !== undefined)
            data.featured = data.featured === 'true' || data.featured === true;
        await prisma_1.default.product.updateMany({
            where: { id: { in: ids } },
            data
        });
        res.json({ message: 'Products updated' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating products' });
    }
};
exports.bulkUpdateProducts = bulkUpdateProducts;
