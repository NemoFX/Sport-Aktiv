import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getWishlist = async (req: Request, res: Response) => {
  const userId = (req as any).user.id;

  try {
    const wishlist = await prisma.wishlist.findMany({
      where: { userId },
      include: {
        product: true,
      },
    });
    res.json(wishlist.map(item => item.product));
  } catch (error) {
    res.status(500).json({ message: 'Error fetching wishlist' });
  }
};

export const addToWishlist = async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const { productId } = req.body;

  try {
    const item = await prisma.wishlist.create({
      data: {
        userId,
        productId,
      },
    });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Error adding to wishlist' });
  }
};

export const removeFromWishlist = async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const { productId } = req.params;

  try {
    await prisma.wishlist.delete({
      where: {
        userId_productId: {
          userId: userId as string,
          productId: productId as string,
        },
      },
    });
    res.json({ message: 'Removed from wishlist' });
  } catch (error) {
    res.status(500).json({ message: 'Error removing from wishlist' });
  }
};
