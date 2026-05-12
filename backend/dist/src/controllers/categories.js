"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteCategory = exports.updateCategory = exports.createCategory = exports.getCategories = void 0;
const prisma_1 = __importDefault(require("../utils/prisma"));
const getCategories = async (req, res) => {
    try {
        const categories = await prisma_1.default.category.findMany({
            include: { children: true },
            where: { parentId: null },
        });
        res.json(categories);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching categories' });
    }
};
exports.getCategories = getCategories;
const createCategory = async (req, res) => {
    const { nameMk, nameSq, parentId } = req.body;
    try {
        const category = await prisma_1.default.category.create({
            data: { nameMk, nameSq, parentId },
        });
        res.status(201).json(category);
    }
    catch (error) {
        res.status(500).json({ message: 'Error creating category' });
    }
};
exports.createCategory = createCategory;
const updateCategory = async (req, res) => {
    const { id } = req.params;
    const { nameMk, nameSq, parentId } = req.body;
    try {
        const category = await prisma_1.default.category.update({
            where: { id: String(id) },
            data: { nameMk, nameSq, parentId },
        });
        res.json(category);
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating category' });
    }
};
exports.updateCategory = updateCategory;
const deleteCategory = async (req, res) => {
    const { id } = req.params;
    try {
        await prisma_1.default.category.delete({ where: { id: String(id) } });
        res.json({ message: 'Category deleted' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error deleting category' });
    }
};
exports.deleteCategory = deleteCategory;
