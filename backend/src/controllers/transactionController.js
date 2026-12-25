const Transaction = require('../models/Transaction');


async function createTransaction(req, res){
    try{
        const transaction = await Transaction.create(req.body);
        res.status(201).json({
            transaction
        });
    }catch(err){
        if(err.code === 11000){
            return res.status(409).json({ error: 'Transaction external reference already exists' });
        }
        if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    console.log(err);
    res.status(500).json({ error: 'Server error' });
    }
}


async function getTransaction(req,res){
    try{
        const transactions = await Transaction.find().sort({createdAt: -1});
        res.status(200).json({
            transactions
        });
    }catch(err){
        res.status(500).json({ error: 'Server error' });
    }
}

module.exports = {
    createTransaction,
    getTransaction
};