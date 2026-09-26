const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { handleValidationErrors } = require('../middlewares/validationMiddleware');

router.get('/', orderController.getAllOrders);

router.get(
  '/:id',
  [
    param('id').isInt({ min: 1 }).withMessage('ID має бути цілим додатним числом'),
    handleValidationErrors
  ],
  orderController.getOrderById
);

router.post(
  '/',
  [
    body('customer').trim().notEmpty().withMessage("Вкажіть ім'я клієнта"),
    body('phone').trim().notEmpty().withMessage('Вкажіть номер телефону'),
    body('pickupTime').trim().notEmpty().withMessage('Вкажіть час самовивозу'),
    body('items').isArray({ min: 1 }).withMessage('Замовлення має містити хоча б один товар'),
    body('items.*.menuItemId').isInt({ min: 1 }).withMessage('Некоректний ID товару'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Кількість товару має бути більше 0'),
    handleValidationErrors
  ],
  orderController.createOrder
);

router.put(
  '/:id/status',
  [
    param('id').isInt({ min: 1 }).withMessage('ID має бути цілим додатним числом'),
    body('status')
      .isIn(['RECEIVED', 'IN_PROGRESS', 'READY', 'COMPLETED', 'CANCELLED'])
      .withMessage('Недопустимий статус замовлення'),
    handleValidationErrors
  ],
  orderController.updateOrderStatus
);

module.exports = router;