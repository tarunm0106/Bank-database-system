// models/Account.js - Account Mongoose Schema
const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema(
  {
    accountId: {
      type: String,
      required: [true, 'Account ID is required'],
      unique: true,
      trim: true,
    },
    customerId: {
      type: String,
      required: [true, 'Customer ID is required'],
      trim: true,
    },
    accountType: {
      type: String,
      required: [true, 'Account Type is required'],
      enum: ['Savings', 'Current', 'Fixed Deposit', 'Recurring Deposit'],
    },
    balance: {
      type: Number,
      required: [true, 'Balance is required'],
      default: 0,
    },
    branchName: {
      type: String,
      required: [true, 'Branch Name is required'],
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Account', accountSchema);
