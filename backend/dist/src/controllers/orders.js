"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteOrder = exports.updateOrderStatus = exports.getAllOrders = exports.getMyOrders = exports.createOrder = void 0;
const prisma_1 = __importDefault(require("../utils/prisma"));
const email_1 = require("../utils/email");
const createOrder = async (req, res) => {
    const { items, totalMk, address, phone } = req.body;
    const userId = req.user.id;
    try {
        const order = await prisma_1.default.order.create({
            data: {
                userId,
                totalMk,
                address,
                phone,
                status: 'pending',
                items: {
                    create: items.map((item) => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        priceMk: item.priceMk,
                        variant: item.variant,
                    })),
                },
            },
            include: {
                items: {
                    include: { product: true }
                },
                user: true
            },
        });
        // WhatsApp Notification logic
        try {
            const ownerPhone = "38970000000"; // Replace with actual owner phone
            const message = `*Nova naracka na SportAktiv!*\n\n` +
                `Od: ${order.user.name}\n` +
                `Tel: ${order.phone}\n` +
                `Adresa: ${order.address}\n` +
                `Vkupno: ${order.totalMk} MKD\n\n` +
                `Proizvodi:\n` +
                order.items.map((item) => `- ${item.product.nameMk} (${item.variant}) x ${item.quantity}`).join('\n');
            console.log('WhatsApp Notification (Simulated):', message);
            // To actually send, you'd use a service like Twilio or a WhatsApp API provider
            // const waLink = `https://wa.me/${ownerPhone}?text=${encodeURIComponent(message)}`;
        }
        catch (waError) {
            console.error('Error with WhatsApp notification logic:', waError);
        }
        // Send email receipt
        try {
            await (0, email_1.sendOrderReceipt)(order.user.email, order);
        }
        catch (emailError) {
            console.error('Error sending receipt email:', emailError);
        }
        res.status(201).json(order);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating order' });
    }
};
exports.createOrder = createOrder;
const getMyOrders = async (req, res) => {
    try {
        const orders = await prisma_1.default.order.findMany({
            where: { userId: req.user.id },
            include: { items: { include: { product: true } } },
            orderBy: { createdAt: 'desc' },
        });
        res.json(orders);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching orders' });
    }
};
exports.getMyOrders = getMyOrders;
const getAllOrders = async (req, res) => {
    try {
        const orders = await prisma_1.default.order.findMany({
            include: { user: true, items: { include: { product: true } } },
            orderBy: { createdAt: 'desc' },
        });
        res.json(orders);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching all orders' });
    }
};
exports.getAllOrders = getAllOrders;
const updateOrderStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        const order = await prisma_1.default.order.update({
            where: { id: String(id) },
            data: { status },
        });
        res.json(order);
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating order status' });
    }
};
exports.updateOrderStatus = updateOrderStatus;
const deleteOrder = async (req, res) => {
    const { id } = req.params;
    try {
        // First delete order items because of foreign key constraint
        await prisma_1.default.orderItem.deleteMany({
            where: { orderId: String(id) }
        });
        await prisma_1.default.order.delete({
            where: { id: String(id) },
        });
        res.json({ message: 'Order deleted successfully' });
    }
    catch (error) {
        console.error('Delete order error:', error);
        res.status(500).json({ message: 'Error deleting order' });
    }
};
exports.deleteOrder = deleteOrder;
