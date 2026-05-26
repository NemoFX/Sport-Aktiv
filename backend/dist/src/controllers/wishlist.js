"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeFromWishlist = exports.addToWishlist = exports.getWishlist = void 0;
const prisma_1 = __importDefault(require("../utils/prisma"));
const getWishlist = async (req, res) => {
    const userId = req.user.id;
    try {
        const wishlist = await prisma_1.default.wishlist.findMany({
            where: { userId },
            include: {
                product: true,
            },
        });
        res.json(wishlist.map(item => item.product));
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching wishlist' });
    }
};
exports.getWishlist = getWishlist;
const addToWishlist = async (req, res) => {
    const userId = req.user.id;
    const { productId } = req.body;
    try {
        const item = await prisma_1.default.wishlist.create({
            data: {
                userId,
                productId,
            },
        });
        res.status(201).json(item);
    }
    catch (error) {
        res.status(500).json({ message: 'Error adding to wishlist' });
    }
};
exports.addToWishlist = addToWishlist;
const removeFromWishlist = async (req, res) => {
    const userId = req.user.id;
    const { productId } = req.params;
    try {
        await prisma_1.default.wishlist.delete({
            where: {
                userId_productId: {
                    userId: userId,
                    productId: productId,
                },
            },
        });
        res.json({ message: 'Removed from wishlist' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error removing from wishlist' });
    }
};
exports.removeFromWishlist = removeFromWishlist;
