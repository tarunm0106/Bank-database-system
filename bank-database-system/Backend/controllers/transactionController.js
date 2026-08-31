// controllers/transactionController.js - Transaction CRUD Controllers
const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

// Helper: validate MongoDB ObjectId
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// @desc    Get all transactions
// @route   GET /api/transactions
const getAllTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find().sort({ transactionDate: -1 });
    res.status(200).json({ success: true, count: transactions.length, data: transactions });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// @desc    Get transaction by ID
// @route   GET /api/transactions/:id
const getTransactionById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid transaction ID format' });
    }
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }
    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid transaction ID format' });
    }
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// @desc    Create new transaction
// @route   POST /api/transactions
const createTransaction = async (req, res) => {
  try {
    const { transactionId, accountId, transactionType, amount, transactionDate } = req.body;

    // Validate required fields before hitting the database
    if (!transactionId || !accountId || !transactionType || amount === undefined || amount === '') {
      return res.status(400).json({
        success: false,
        message: 'All fields are required: transactionId, accountId, transactionType, amount',
      });
    }

    // Ensure amount is a valid number
    const numAmount = Number(amount);
    if (isNaN(numAmount)) {
      return res.status(400).json({ success: false, message: 'Amount must be a valid number' });
    }

    // Parse transactionDate properly if provided
    let parsedDate;
    if (transactionDate) {
      parsedDate = new Date(transactionDate);
      if (isNaN(parsedDate.getTime())) {
        return res.status(400).json({ success: false, message: 'Invalid transaction date format' });
      }
    }

    const transaction = await Transaction.create({
      transactionId,
      accountId,
      transactionType,
      amount: numAmount,
      transactionDate: parsedDate || new Date(),
    });
    res.status(201).json({ success: true, message: 'Transaction created successfully', data: transaction });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({ success: false, message: `${field} already exists` });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(400).json({ success: false, message: 'Validation Error', error: error.message });
  }
};

// @desc    Update transaction
// @route   PUT /api/transactions/:id
const updateTransaction = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid transaction ID format' });
    }

    // If amount is provided, ensure it's a valid number
    if (req.body.amount !== undefined) {
      const numAmount = Number(req.body.amount);
      if (isNaN(numAmount)) {
        return res.status(400).json({ success: false, message: 'Amount must be a valid number' });
      }
      req.body.amount = numAmount;
    }

    // If transactionDate is provided, parse it properly
    if (req.body.transactionDate) {
      const parsedDate = new Date(req.body.transactionDate);
      if (isNaN(parsedDate.getTime())) {
        return res.status(400).json({ success: false, message: 'Invalid transaction date format' });
      }
      req.body.transactionDate = parsedDate;
    }

    const transaction = await Transaction.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }
    res.status(200).json({ success: true, message: 'Transaction updated successfully', data: transaction });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({ success: false, message: `${field} already exists` });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid transaction ID format' });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(400).json({ success: false, message: 'Validation Error', error: error.message });
  }
};

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
const deleteTransaction = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid transaction ID format' });
    }
    const transaction = await Transaction.findByIdAndDelete(req.params.id);
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }
    res.status(200).json({ success: true, message: 'Transaction deleted successfully' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid transaction ID format' });
    }
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

module.exports = { getAllTransactions, getTransactionById, createTransaction, updateTransaction, deleteTransaction };
