"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = __importDefault(require("../utils/prisma"));
const auth_1 = require("../middleware/auth");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticate, auth_1.isAdmin, async (req, res) => {
    try {
        const users = await prisma_1.default.user.findMany({
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                address: true,
                phone: true,
                avatar: true,
                loyaltyPoints: true,
                createdAt: true,
                _count: {
                    select: { orders: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(users);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching users' });
    }
});
router.put('/profile', auth_1.authenticate, async (req, res) => {
    const { name, address, phone, avatar } = req.body;
    const userId = req.user.id;
    try {
        const user = await prisma_1.default.user.update({
            where: { id: userId },
            data: { name, address, phone, avatar },
            select: { id: true, email: true, name: true, role: true, address: true, phone: true, avatar: true, loyaltyPoints: true }
        });
        res.json(user);
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating profile' });
    }
});
router.put('/change-password', auth_1.authenticate, async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;
    try {
        const user = await prisma_1.default.user.findUnique({ where: { id: userId } });
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        const isMatch = await bcryptjs_1.default.compare(currentPassword, user.password);
        if (!isMatch)
            return res.status(400).json({ message: 'Incorrect current password' });
        const hashedPassword = await bcryptjs_1.default.hash(newPassword, 10);
        await prisma_1.default.user.update({
            where: { id: user.id },
            data: { password: hashedPassword }
        });
        res.json({ message: 'Password updated successfully' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating password' });
    }
});
router.put('/:id/loyalty', auth_1.authenticate, auth_1.isAdmin, async (req, res) => {
    const { id } = req.params;
    const { loyaltyPoints } = req.body;
    try {
        const user = await prisma_1.default.user.update({
            where: { id: String(id) },
            data: { loyaltyPoints: Number(loyaltyPoints) },
            select: { id: true, email: true, loyaltyPoints: true }
        });
        res.json(user);
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating loyalty points' });
    }
});
router.put('/:id/role', auth_1.authenticate, auth_1.isAdmin, async (req, res) => {
    const { id } = req.params;
    const { role } = req.body;
    try {
        const user = await prisma_1.default.user.update({
            where: { id: String(id) },
            data: { role },
            select: { id: true, email: true, name: true, role: true }
        });
        res.json(user);
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating user role' });
    }
});
router.delete('/:id', auth_1.authenticate, auth_1.isAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        // Check if user has orders before deleting or handle cascading
        const userOrders = await prisma_1.default.order.findMany({ where: { userId: String(id) } });
        if (userOrders.length > 0) {
            return res.status(400).json({ message: 'Не може да се избрише корисник кој има направено нарачки.' });
        }
        await prisma_1.default.user.delete({
            where: { id: String(id) },
        });
        res.json({ message: 'User deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error deleting user' });
    }
});
exports.default = router;
