"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPassword = exports.forgotPassword = exports.getProfile = exports.login = exports.resendVerification = exports.verifyEmail = exports.register = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = __importDefault(require("../utils/prisma"));
const email_1 = require("../utils/email");
const crypto_1 = __importDefault(require("crypto"));
const register = async (req, res) => {
    const { email, password, name } = req.body;
    try {
        const existingUser = await prisma_1.default.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        const verificationToken = crypto_1.default.randomBytes(32).toString('hex');
        // Check for welcome bonus in settings
        const welcomeBonusSetting = await prisma_1.default.settings.findUnique({ where: { key: 'welcome_bonus_mkd' } });
        const welcomeBonus = welcomeBonusSetting ? parseInt(welcomeBonusSetting.value) : 0;
        const user = await prisma_1.default.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                role: 'customer',
                verificationToken,
                loyaltyPoints: welcomeBonus
            },
        });
        await (0, email_1.sendVerificationEmail)(email, verificationToken);
        res.status(201).json({
            message: 'Успешна регистрација. Проверете ја вашата е-пошта за верификација.',
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                isVerified: user.isVerified
            },
            token: jsonwebtoken_1.default.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'supersecretkey', { expiresIn: '7d' })
        });
    }
    catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Error creating user' });
    }
};
exports.register = register;
const verifyEmail = async (req, res) => {
    const { token } = req.body;
    try {
        const user = await prisma_1.default.user.findFirst({
            where: { verificationToken: token },
        });
        if (!user) {
            return res.status(400).json({ message: 'Невалиден токен.' });
        }
        await prisma_1.default.user.update({
            where: { id: user.id },
            data: {
                isVerified: true,
                verificationToken: null,
            },
        });
        res.json({ message: 'Е-поштата е успешно верификувана!' });
    }
    catch (error) {
        res.status(500).json({ message: 'Грешка при верификација.' });
    }
};
exports.verifyEmail = verifyEmail;
const resendVerification = async (req, res) => {
    try {
        const user = await prisma_1.default.user.findUnique({
            where: { id: req.user.id },
        });
        if (!user) {
            return res.status(404).json({ message: 'Корисникот не е пронајден.' });
        }
        if (user.isVerified) {
            return res.status(400).json({ message: 'Корисникот е веќе верификуван.' });
        }
        const verificationToken = crypto_1.default.randomBytes(32).toString('hex');
        await prisma_1.default.user.update({
            where: { id: user.id },
            data: { verificationToken },
        });
        await (0, email_1.sendVerificationEmail)(user.email, verificationToken);
        res.json({ message: 'Линкот за верификација е повторно испратен на вашата е-пошта.' });
    }
    catch (error) {
        res.status(500).json({ message: 'Грешка при испраќање.' });
    }
};
exports.resendVerification = resendVerification;
const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await prisma_1.default.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'supersecretkey', { expiresIn: '7d' });
        res.json({
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                isVerified: user.isVerified
            },
            token
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Error logging in' });
    }
};
exports.login = login;
const getProfile = async (req, res) => {
    try {
        const user = await prisma_1.default.user.findUnique({
            where: { id: req.user.id },
            select: { id: true, email: true, name: true, role: true, isVerified: true, createdAt: true },
        });
        res.json(user);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching profile' });
    }
};
exports.getProfile = getProfile;
const forgotPassword = async (req, res) => {
    const { email } = req.body;
    try {
        const user = await prisma_1.default.user.findUnique({ where: { email } });
        if (!user) {
            return res.json({ message: 'Доколку корисникот постои, испратен е линк за ресетирање.' });
        }
        const resetToken = jsonwebtoken_1.default.sign({ id: user.id, type: 'reset' }, process.env.JWT_SECRET || 'supersecretkey', { expiresIn: '1h' });
        await (0, email_1.sendPasswordResetEmail)(email, resetToken);
        res.json({ message: 'Доколку корисникот постои, испратен е линк за ресетирање.' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error in forgot password' });
    }
};
exports.forgotPassword = forgotPassword;
const resetPassword = async (req, res) => {
    const { token, password } = req.body;
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'supersecretkey');
        if (decoded.type !== 'reset') {
            return res.status(400).json({ message: 'Invalid token type' });
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        await prisma_1.default.user.update({
            where: { id: decoded.id },
            data: { password: hashedPassword },
        });
        res.json({ message: 'Лозинката е успешно променета!' });
    }
    catch (error) {
        res.status(400).json({ message: 'Невалиден или истечен линк за ресетирање.' });
    }
};
exports.resetPassword = resetPassword;
