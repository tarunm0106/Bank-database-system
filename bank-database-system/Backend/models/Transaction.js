// models/Transaction.js - Transaction Mongoose Schema
const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      required: [true, 'Transaction ID is required'],
      unique: true,
      trim: true,
    },
    accountId: {
      type: String,
      required: [true, 'Account ID is required'],
      trim: true,
    },
    transactionType: {
      type: String,
      required: [true, 'Transaction Type is required'],
      enum: ['Deposit', 'Withdrawal', 'Transfer'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
    },
    transactionDate: {
      type: Date,
      required: [true, 'Transaction Date is required'],
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
