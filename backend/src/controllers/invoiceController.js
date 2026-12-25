const Invoice = require('../models/Invoice');

async function createInvoice(req , res){
    try{
        const invoice = await Invoice.create(req.body);
        res.status(201).json(invoice);
    } catch(err){
        console.log(err);
        res.status(500).json({
            error: 'Server error'
        });
    }
};

async function getInvoices(req,res){
    try{
        const invoices = await Invoice.find().sort({createdAt:-1});
        res.status(200).json({
            invoices
        });
    
    }catch(err){
        console.log(err);
        res.status(500).json({
            error: 'Server error'
        })
    }
};

module.exports ={
    createInvoice,
    getInvoices
};