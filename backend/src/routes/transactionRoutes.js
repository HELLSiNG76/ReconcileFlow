const express = require('express');

const router = express.Router();

const { createTransaction, getTransaction} = require('../controllers/transactionController');


router.post('/',createTransaction);
router.get('/', getTransaction);

module.exports = router;