"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const prisma = new client_1.PrismaClient();
async function main() {
    const feedsPath = path_1.default.join(process.cwd(), 'src', 'data', 'feeds.json');
    const feedsData = fs_1.default.readFileSync(feedsPath, 'utf8');
    const feeds = JSON.parse(feedsData);
    for (const feed of feeds) {
        const existing = await prisma.feed.findUnique({ where: { link: feed.link } });
        if (!existing) {
            await prisma.feed.create({
                data: {
                    title: feed.title,
                    link: feed.link,
                    category: feed.category,
                },
            });
            console.log(`Inserted feed: ${feed.title}`);
        }
        else {
            console.log(`Feed exists: ${feed.title}`);
        }
    }
    console.log('Done loading feeds.');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
