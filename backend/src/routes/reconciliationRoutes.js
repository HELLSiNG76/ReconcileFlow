const express = require('express');
const router = express.Router();
const { runTransactionReconciliation } = require('../controllers/reconciliationController');

router.post('/transactions/:transactionId', runTransactionReconciliation);

module.exports = router;