require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();
const menu = [
  ['Hot Coffee', 'latte', 'Vanilla Oat Latte', 'Espresso and silky oat milk with a hint of vanilla.', 230, true, 155, 4],
  ['Cold Coffee', 'iced', 'Iced Cloud Coffee', 'Slow-steeped coffee over ice, finished with a soft layer of cream.', 250, true, 168, 4],
  ['Beverages', 'drink', 'Peach & Citrus Fizz', 'Peach, fresh citrus and sparkling water over ice.', 195, false, 102, 0],
  ['Sandwiches', 'sandwich', 'Pesto Grilled Cheese', 'Melted cheddar and basil pesto on toasted sourdough.', 295, true, 420, 16],
  ['Breakfast', 'breakfast', 'The Morning Toast', 'Sourdough with smashed avocado, chilli flakes and lemon.', 290, false, 315, 9],
  ['Rice Bowls', 'bowl', 'Garden Harvest Bowl', 'Seasonal greens, spiced chickpeas and warm rice with a lemon dressing.', 345, false, 498, 14],
  ['Desserts', 'dessert', 'Dark Chocolate Cake', 'A generous slice of soft chocolate cake layered with ganache.', 260, false, 380, 5],
];
async function main() {
  await db.$transaction(async tx => {
    await tx.siteSettings.upsert({ where: { id: 'site' }, update: {}, create: {
      heroDescription: 'Specialty coffee, feel-good food and a little room to slow down.',
      about: '018 Café is built around the simple pleasures of a well-made coffee and a meal worth lingering over. Take a seat, order something you love, and settle into the good part of your day.',
    } });
    for (const [position, [name, photo, product, description, price, bestseller, calories, protein]] of menu.entries()) {
      const image = '/photos/' + photo + '.jpg';
      const category = await tx.category.upsert({ where: { name }, update: {}, create: { name, image, position } });
      await tx.menuItem.upsert({ where: { id: 'demo-menu-' + position }, update: {}, create: { id: 'demo-menu-' + position, name: product, description, image, price, bestseller, calories, protein, vegetarian: true, published: true, categoryId: category.id } });
    }
    const coldCoffee = await tx.category.findUniqueOrThrow({ where: { name: 'Cold Coffee' } });
    await tx.menuItem.upsert({ where: { id: 'demo-cold-brew' }, update: {}, create: {
      id: 'demo-cold-brew', name: 'House Cold Brew', description: 'Slow-steeped black coffee served over ice.', image: '/photos/iced.jpg', price: 215, vegetarian: true, published: true, available: false, categoryId: coldCoffee.id,
    } });
    await tx.offer.upsert({ where: { id: 'demo-offer' }, update: {}, create: {
      id: 'demo-offer', title: 'Coffee & cake', description: 'Sample offer · Pair a hot coffee with a slice of chocolate cake for ₹390.', image: '/photos/dessert.jpg',
      startsAt: new Date('2025-01-01T00:00:00+05:30'), endsAt: new Date('2030-12-31T23:59:59+05:30'),
    } });
    for (const [position, [photo, caption]] of [['room', 'A quiet corner'], ['latte', 'At the coffee bar'], ['coffee', 'Space to catch up'], ['breakfast', 'Breakfast is served']].entries()) {
      const id = 'demo-gallery-' + position;
      await tx.galleryImage.upsert({ where: { id }, update: {}, create: { id, image: '/photos/' + photo + '.jpg', caption, position } });
    }
  });
  console.log('Demo content seeded. Review the sample menu and add your café details before launch.');
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => db.$disconnect());
