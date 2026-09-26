const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Очищення старих даних
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.menuItem.deleteMany({});
  await prisma.category.deleteMany({});

  // Створення категорії Кава
  const coffeeCategory = await prisma.category.create({
    data: {
      name: 'Кава',
      menuItems: {
        create: [
          { name: 'Еспресо', description: 'Класична міцна кава', price: 45.0 },
          { name: 'Американо', description: 'Еспресо з гарячою водою', price: 50.0 },
          { name: 'Капучино', description: 'Еспресо з збитим молоком', price: 65.0 },
          { name: 'Лате', description: 'Ніжна кава з великою кількістю молока', price: 70.0 }
        ]
      }
    }
  });

  // Створення категорії Десерти
  const dessertCategory = await prisma.category.create({
    data: {
      name: 'Десерти',
      menuItems: {
        create: [
          { name: 'Круасан', description: 'Масляний класичний круасан', price: 55.0 },
          { name: 'Чізкейк', description: 'Ніжний сирний десерт', price: 85.0 }
        ]
      }
    }
  });

  console.log('Базу даних успішно заповнено тестовими даними!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });