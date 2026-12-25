const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
    invoiceNumber: {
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
    amount:{
        type: Number,
        required: true,
    },
    currency: {
        type: String,
        default: 'INR',
        trim: true,
    },
    invoiceDate: {
        type: Date,
        required: true,
    },
    status: {
        type: String,
        enum: ['unmatched', 'needs_review', 'reconciled', 'disputed'],
        default: 'unmatched',
    },
},
{timestamps: true}
);

const newInvoice = mongoose.model('Invoice',invoiceSchema);



module.exports = mongoose.model('Invoice', invoiceSchema);