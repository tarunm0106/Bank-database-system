// routes/accountRoutes.js - Account API Routes
const express = require('express');
const router = express.Router();
const {
  getAllAccounts,
  getAccountById,
  createAccount,
  updateAccount,
  deleteAccount,
} = require('../controllers/accountController');

router.route('/').get(getAllAccounts).post(createAccount);
router.route('/:id').get(getAccountById).put(updateAccount).delete(deleteAccount);

module.exports = router;
