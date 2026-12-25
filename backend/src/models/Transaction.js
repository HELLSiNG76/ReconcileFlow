const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
    {
        externalRef: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        vendorName: {
            type: String,
            required: true,
            trim: true,
        },
        amount: {
            type: Number,
            required: true,
        },
        currency: {
            type: String,
            default: 'INR',
            trim : true,
        },
        txnDate: {
            type: Date,
            required : true,
        },
        status:{
            type: String,
            enum: ['unmatched', 'needs_review', 'reconciled'],
            default: 'unmatched',
        },
    },
    {
        timestamps: true
    }
);

const transaction = mongoose.model('Transaction',transactionSchema);

module.exports = transaction;