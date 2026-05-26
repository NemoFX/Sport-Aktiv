import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { sendOrderReceipt } from '../utils/email';

export const createOrder = async (req: any, res: Response) => {
  const { items, totalMk, address, phone } = req.body;
  const userId = req.user.id;

  try {
    const order = await prisma.order.create({
      data: {
        userId,
        totalMk,
        address,
        phone,
        status: 'pending',
        items: {
          create: items.map((item: any) => ({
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
        order.items.map((item: any) => `- ${item.product.nameMk} (${item.variant}) x ${item.quantity}`).join('\n');
      
      console.log('WhatsApp Notification (Simulated):', message);
      // To actually send, you'd use a service like Twilio or a WhatsApp API provider
      // const waLink = `https://wa.me/${ownerPhone}?text=${encodeURIComponent(message)}`;
    } catch (waError) {
      console.error('Error with WhatsApp notification logic:', waError);
    }

    // Send email receipt
    try {
      await sendOrderReceipt(order.user.email, order);
    } catch (emailError) {
      console.error('Error sending receipt email:', emailError);
    }

    res.status(201).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error creating order' });
  }
};

export const getMyOrders = async (req: any, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching orders' });
  }
};

export const getAllOrders = async (req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      include: { user: true, items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching all orders' });
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const order = await prisma.order.update({
      where: { id: String(id) },
      data: { status },
    });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Error updating order status' });
  }
};

export const deleteOrder = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    // First delete order items because of foreign key constraint
    await prisma.orderItem.deleteMany({
      where: { orderId: String(id) }
    });
    
    await prisma.order.delete({
      where: { id: String(id) },
    });
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    console.error('Delete order error:', error);
    res.status(500).json({ message: 'Error deleting order' });
  }
};
