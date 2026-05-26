import { Router, Request, Response } from 'express';
import prisma from '../utils/prisma';
import { authenticate, isAdmin } from '../middleware/auth';
import bcrypt from 'bcryptjs';

const router = Router();

router.get('/', authenticate, isAdmin, async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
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
      } as any,
      orderBy: { createdAt: 'desc' }
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users' });
  }
});

router.put('/profile', authenticate, async (req: Request, res: Response) => {
  const { name, address, phone, avatar } = req.body;
  const userId = (req as any).user.id;
  try {
    const user = await (prisma.user as any).update({
      where: { id: userId },
      data: { name, address, phone, avatar },
      select: { id: true, email: true, name: true, role: true, address: true, phone: true, avatar: true, loyaltyPoints: true }
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile' });
  }
});

router.put('/change-password', authenticate, async (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  const userId = (req as any).user.id;
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Incorrect current password' });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword }
    });

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating password' });
  }
});

router.put('/:id/loyalty', authenticate, isAdmin, async (req: Request, res: Response) => {
  const { id } = req.params;
  const { loyaltyPoints } = req.body;
  try {
    const user = await (prisma.user as any).update({
      where: { id: String(id) },
      data: { loyaltyPoints: Number(loyaltyPoints) },
      select: { id: true, email: true, loyaltyPoints: true }
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error updating loyalty points' });
  }
});

router.put('/:id/role', authenticate, isAdmin, async (req: Request, res: Response) => {
  const { id } = req.params;
  const { role } = req.body;
  try {
    const user = await prisma.user.update({
      where: { id: String(id) },
      data: { role },
      select: { id: true, email: true, name: true, role: true }
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error updating user role' });
  }
});

router.delete('/:id', authenticate, isAdmin, async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    // Check if user has orders before deleting or handle cascading
    const userOrders = await prisma.order.findMany({ where: { userId: String(id) } });
    if (userOrders.length > 0) {
      return res.status(400).json({ message: 'Не може да се избрише корисник кој има направено нарачки.' });
    }

    await prisma.user.delete({
      where: { id: String(id) },
    });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user' });
  }
});

export default router;
