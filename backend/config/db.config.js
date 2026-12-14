const mongoose = require('mongoose');

const connectDB = async _ => {
    try {
        const conn = await mongoose.connect(process.env.DATABASE_URI);
        console.log(`database connected: ${conn.connection.host}`)
    } catch (err) {
        console.log(err)
        process.exit(1);
    }

}
module.exports = { connectDB };

