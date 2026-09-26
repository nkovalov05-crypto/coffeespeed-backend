const prisma = require('../config/database');

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: {
          include: {
            menuItem: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      status: 'success',
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Помилка при отриманні замовлень: ' + error.message
    });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const orderId = parseInt(req.params.id, 10);
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            menuItem: true
          }
        }
      }
    });

    if (!order) {
      return res.status(404).json({
        status: 'error',
        message: 'Замовлення не знайдено'
      });
    }

    res.json({
      status: 'success',
      data: order
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Помилка при отриманні замовлення: ' + error.message
    });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const { customer, phone, pickupTime, items } = req.body;

    let totalAmount = 0;
    const orderItemsData = [];

    for (const item of items) {
      const menuItem = await prisma.menuItem.findUnique({
        where: { id: item.menuItemId }
      });

      if (!menuItem) {
        return res.status(400).json({
          status: 'error',
          message: `Товар з ID ${item.menuItemId} не знайдено в меню`
        });
      }

      totalAmount += menuItem.price * item.quantity;
      orderItemsData.push({
        menuItemId: item.menuItemId,
        quantity: item.quantity
      });
    }

    const newOrder = await prisma.order.create({
      data: {
        customer,
        phone,
        pickupTime,
        totalAmount,
        status: 'RECEIVED',
        items: {
          create: orderItemsData
        }
      },
      include: {
        items: {
          include: {
            menuItem: true
          }
        }
      }
    });

    res.status(201).json({
      status: 'success',
      data: newOrder
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Помилка при створенні замовлення: ' + error.message
    });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const orderId = parseInt(req.params.id, 10);
    const { status } = req.body;

    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId }
    });

    if (!existingOrder) {
      return res.status(404).json({
        status: 'error',
        message: 'Замовлення не знайдено'
      });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status }
    });

    if (status === 'READY') {
      console.log(`[Telegram Bot Notification] 🔔 Клієнту ${updatedOrder.customer}: Замовлення #${updatedOrder.id} ГОТОВЕ!`);
    }

    res.json({
      status: 'success',
      data: updatedOrder
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Помилка при оновленні статусу: ' + error.message
    });
  }
};