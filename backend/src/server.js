const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./db');
const invoiceRouter = require('./routes/invoiceRoutes');
const transactionRouter = require('./routes/transactionRoutes');
const reconciliationRoutes = require('./routes/reconciliationRoutes');
const cors = require('cors');


require('dotenv').config();

const app = express();

app.use(express.json());
app.use(cors());
app.use("/api/invoices",invoiceRouter);
app.use("/api/transactions",transactionRouter);
app.use('/api/reconcile', reconciliationRoutes);

const PORT = process.env.PORT;


app.get('/',(req,res)=>{
    res.send("Hello Boss, I'm at your service");
});

connectDB().then(
    ()=>{
        console.log("Connected to MongoDB");
        app.listen(PORT,()=>{
            console.log(`Server is running on port ${PORT}`);
        });
    }
)
.catch((err)=>{
    console.log("Error connecting to MongoDB:",err);
    process.exit(1);
});