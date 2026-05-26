import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma';
import { sendVerificationEmail, sendPasswordResetEmail } from '../utils/email';
import crypto from 'crypto';

export const register = async (req: Request, res: Response) => {
  const { email, password, name } = req.body;

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString('hex');
    
    // Check for welcome bonus in settings
    const welcomeBonusSetting = await prisma.settings.findUnique({ where: { key: 'welcome_bonus_mkd' } });
    const welcomeBonus = welcomeBonusSetting ? parseInt(welcomeBonusSetting.value) : 0;

    const user = await (prisma.user as any).create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'customer',
        verificationToken,
        loyaltyPoints: welcomeBonus
      },
    });

    await sendVerificationEmail(email, verificationToken);

    res.status(201).json({ 
      message: 'Успешна регистрација. Проверете ја вашата е-пошта за верификација.',
      user: { 
        id: user.id, 
        email: user.email, 
        name: user.name, 
        role: user.role,
        isVerified: (user as any).isVerified 
      },
      token: jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'supersecretkey',
        { expiresIn: '7d' }
      )
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Error creating user' });
  }
};

export const verifyEmail = async (req: Request, res: Response) => {
  const { token } = req.body;

  try {
    const user = await (prisma.user as any).findFirst({
      where: { verificationToken: token },
    });

    if (!user) {
      return res.status(400).json({ message: 'Невалиден токен.' });
    }

    await (prisma.user as any).update({
      where: { id: user.id },
      data: {
        isVerified: true,
        verificationToken: null,
      },
    });

    res.json({ message: 'Е-поштата е успешно верификувана!' });
  } catch (error) {
    res.status(500).json({ message: 'Грешка при верификација.' });
  }
};

export const resendVerification = async (req: any, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    if (!user) {
      return res.status(404).json({ message: 'Корисникот не е пронајден.' });
    }

    if ((user as any).isVerified) {
      return res.status(400).json({ message: 'Корисникот е веќе верификуван.' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    await (prisma.user as any).update({
      where: { id: user.id },
      data: { verificationToken },
    });

    await sendVerificationEmail(user.email, verificationToken);

    res.json({ message: 'Линкот за верификација е повторно испратен на вашата е-пошта.' });
  } catch (error) {
    res.status(500).json({ message: 'Грешка при испраќање.' });
  }
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'supersecretkey',
      { expiresIn: '7d' }
    );

    res.json({ 
      user: { 
        id: user.id, 
        email: user.email, 
        name: user.name, 
        role: user.role,
        isVerified: (user as any).isVerified 
      }, 
      token 
    });
  } catch (error) {
    res.status(500).json({ message: 'Error logging in' });
  }
};

export const getProfile = async (req: any, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, name: true, role: true, isVerified: true, createdAt: true } as any,
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile' });
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.json({ message: 'Доколку корисникот постои, испратен е линк за ресетирање.' });
    }

    const resetToken = jwt.sign(
      { id: user.id, type: 'reset' },
      process.env.JWT_SECRET || 'supersecretkey',
      { expiresIn: '1h' }
    );

    await sendPasswordResetEmail(email, resetToken);
    
    res.json({ message: 'Доколку корисникот постои, испратен е линк за ресетирање.' });
  } catch (error) {
    res.status(500).json({ message: 'Error in forgot password' });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  const { token, password } = req.body;
  try {
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'supersecretkey');
    if (decoded.type !== 'reset') {
      return res.status(400).json({ message: 'Invalid token type' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await prisma.user.update({
      where: { id: decoded.id },
      data: { password: hashedPassword },
    });

    res.json({ message: 'Лозинката е успешно променета!' });
  } catch (error) {
    res.status(400).json({ message: 'Невалиден или истечен линк за ресетирање.' });
  }
};
