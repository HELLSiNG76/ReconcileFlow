const Invoice = require('../models/Invoice');
const Transaction = require('../models/Transaction');


function normalizeVendor(name=''){
    return name.trim().toLowerCase();
}


async function reconcileTransaction(transactionId){
    const txn = await Transaction.findById(transactionId);
    if(!txn){
        return {
            error: 'Transaction not found', status: 404
        };
    }

    const normalizedTxnVendor = normalizeVendor(txn.vendorName);


    const candidateInvoices = await Invoice.find({ status: 'unmatched'});


    const exactMatch = candidateInvoices.find(
        (inv)=>
            normalizeVendor(inv.vendorName) === normalizedTxnVendor &&
        inv.amount ===txn.amount
    );

    if(exactMatch) {

        exactMatch.status = 'reconcile';
        await exactMatch.save();

        txn.status = 'reconciled';
        await txn.save();

        return{
            status: 200,
            result: {
                outcome: 'reconciled',
                invoiceId: exactMatch._id,
                transactionId: txn._id,
            },
        };

    }
    const vendorOnlyMatch = candidateInvoices.find(
    (inv) => normalizeVendor(inv.vendorName) === normalizedTxnVendor
  );


  if (vendorOnlyMatch) {
    txn.status = 'needs_review';
    await txn.save();

    return {
      status: 200,
      result: {
        outcome: 'needs_review',
        reason: 'Vendor matched, but amount differs',
        invoiceId: vendorOnlyMatch._id,
        transactionId: txn._id,
      },
    };
  }

  txn.status = 'unmatched';
  await txn.save();

  return {
    status: 200,
    result: {
      outcome: 'unmatched',
      reason: 'No matching unmatched invoice found',
      transactionId: txn._id,
    },
  };

}

module.exports ={
    reconcileTransaction,
};