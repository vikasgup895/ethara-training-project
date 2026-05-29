const mongoose = require('mongoose');

const incomeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0']
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['Salary', 'Freelance', 'Investment', 'Business', 'Other'],
        message: '{VALUE} is not a valid income category'
      }
    },
    source: {
      type: String,
      required: [true, 'Source is required'],
      trim: true
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      index: true
    },
    notes: {
      type: String,
      default: '',
      trim: true
    }
  },
  {
    timestamps: true
  }
);

const Income = mongoose.model('Income', incomeSchema);

module.exports = Income;
