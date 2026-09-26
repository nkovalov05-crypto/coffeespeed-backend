const prisma = require('../config/database');

exports.getMenu = async (req, res) => {
  try {
    const menu = await prisma.category.findMany({
      include: {
        menuItems: true
      }
    });

    res.json({
      status: 'success',
      data: menu
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Помилка при отриманні меню: ' + error.message
    });
  }
};