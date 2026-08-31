// controllers/accountController.js - Account CRUD Controllers
const mongoose = require('mongoose');
const Account = require('../models/Account');

// Helper: validate MongoDB ObjectId
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// @desc    Get all accounts
// @route   GET /api/accounts
const getAllAccounts = async (req, res) => {
  try {
    const accounts = await Account.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: accounts.length, data: accounts });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// @desc    Get account by ID
// @route   GET /api/accounts/:id
const getAccountById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid account ID format' });
    }
    const account = await Account.findById(req.params.id);
    if (!account) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }
    res.status(200).json({ success: true, data: account });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid account ID format' });
    }
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// @desc    Create new account
// @route   POST /api/accounts
const createAccount = async (req, res) => {
  try {
    const { accountId, customerId, accountType, balance, branchName } = req.body;

    // Validate required fields before hitting the database
    if (!accountId || !customerId || !accountType || balance === undefined || balance === '' || !branchName) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required: accountId, customerId, accountType, balance, branchName',
      });
    }

    // Ensure balance is a valid number
    const numBalance = Number(balance);
    if (isNaN(numBalance)) {
      return res.status(400).json({ success: false, message: 'Balance must be a valid number' });
    }

    const account = await Account.create({
      accountId,
      customerId,
      accountType,
      balance: numBalance,
      branchName,
    });
    res.status(201).json({ success: true, message: 'Account created successfully', data: account });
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

// @desc    Update account
// @route   PUT /api/accounts/:id
const updateAccount = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid account ID format' });
    }

    // If balance is provided, ensure it's a valid number
    if (req.body.balance !== undefined) {
      const numBalance = Number(req.body.balance);
      if (isNaN(numBalance)) {
        return res.status(400).json({ success: false, message: 'Balance must be a valid number' });
      }
      req.body.balance = numBalance;
    }

    const account = await Account.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!account) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }
    res.status(200).json({ success: true, message: 'Account updated successfully', data: account });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({ success: false, message: `${field} already exists` });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid account ID format' });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(400).json({ success: false, message: 'Validation Error', error: error.message });
  }
};

// @desc    Delete account
// @route   DELETE /api/accounts/:id
const deleteAccount = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid account ID format' });
    }
    const account = await Account.findByIdAndDelete(req.params.id);
    if (!account) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }
    res.status(200).json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid account ID format' });
    }
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

module.exports = { getAllAccounts, getAccountById, createAccount, updateAccount, deleteAccount };
