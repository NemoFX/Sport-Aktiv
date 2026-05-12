"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
require("dotenv/config");
const prisma = new client_1.PrismaClient();
async function main() {
    // Create Admin
    const hashedPassword = await bcryptjs_1.default.hash('admin123', 10);
    await prisma.user.upsert({
        where: { email: 'admin@sportaktiv.mk' },
        update: {},
        create: {
            email: 'admin@sportaktiv.mk',
            password: hashedPassword,
            name: 'Admin User',
            role: 'admin',
        },
    });
    // Create Categories
    const sports = await prisma.category.create({
        data: { nameMk: 'Спорт', nameSq: 'Sport' },
    });
    const football = await prisma.category.create({
        data: { nameMk: 'Фудбал', nameSq: 'Futboll', parentId: sports.id },
    });
    const basketball = await prisma.category.create({
        data: { nameMk: 'Кошарка', nameSq: 'Basketboll', parentId: sports.id },
    });
    // Create Products
    await prisma.product.create({
        data: {
            nameMk: 'Nike Air Max Фудбалски копачки',
            nameSq: 'Nike Air Max Këpucë futbolli',
            descriptionMk: 'Висококвалитетни копачки за професионалци.',
            descriptionSq: 'Këpucë futbolli të cilësisë së lartë për profesionistë.',
            priceMk: 5490,
            images: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff',
            stock: 50,
            categoryId: football.id,
            featured: true,
            variants: JSON.stringify({ sizes: ['40', '41', '42', '43', '44'], colors: ['Red', 'Blue'] }),
        },
    });
    await prisma.product.create({
        data: {
            nameMk: 'Spalding Кошаркарска топка',
            nameSq: 'Spalding Top i basketbollit',
            descriptionMk: 'Официјална топка за натпревари.',
            descriptionSq: 'Top zyrtar i ndeshjes.',
            priceMk: 1800,
            images: 'https://images.unsplash.com/photo-1519861531473-9200262188bf',
            stock: 100,
            categoryId: basketball.id,
            featured: true,
        },
    });
    // Default Settings
    await prisma.settings.upsert({
        where: { key: 'primary_color' },
        update: {},
        create: { key: 'primary_color', value: '#ef4444' }, // Red-500
    });
    await prisma.settings.upsert({
        where: { key: 'eur_rate' },
        update: {},
        create: { key: 'eur_rate', value: '61.5' },
    });
    console.log('Seed completed!');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
