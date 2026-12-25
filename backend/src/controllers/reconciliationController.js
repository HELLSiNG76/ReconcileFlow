const { reconcileTransaction } = require('../services/reconciliationService');

async function runTransactionReconciliation(req, res) {
  try {
    const { transactionId } = req.params;
    const response = await reconcileTransaction(transactionId);

    if (response.error) {
      return res.status(response.status).json({ error: response.error });
    }

    return res.status(response.status).json(response.result);
  } catch (err) {
    console.error('Reconcile error: ',err);
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid transaction ID format' });
    }
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = {
  runTransactionReconciliation,
};