"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSettings = exports.getSettings = void 0;
const prisma_1 = __importDefault(require("../utils/prisma"));
const getSettings = async (req, res) => {
    try {
        const settings = await prisma_1.default.settings.findMany();
        const settingsMap = settings.reduce((acc, curr) => {
            acc[curr.key] = curr.value;
            return acc;
        }, {});
        res.json(settingsMap);
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching settings' });
    }
};
exports.getSettings = getSettings;
const updateSettings = async (req, res) => {
    const settings = req.body; // { key: value, ... }
    try {
        const updates = Object.entries(settings).map(([key, value]) => {
            return prisma_1.default.settings.upsert({
                where: { key },
                update: { value: String(value) },
                create: { key, value: String(value) },
            });
        });
        await Promise.all(updates);
        res.json({ message: 'Settings updated' });
    }
    catch (error) {
        res.status(500).json({ message: 'Error updating settings' });
    }
};
exports.updateSettings = updateSettings;
