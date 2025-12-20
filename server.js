import app from './app.js';
import * as dotenv from 'dotenv';
import { connectDb } from './src/databases/dbConnection/db.connection.js';

dotenv.config();

const port = process.env.PORT || 3000;


process.on('uncaughtException', err => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});


connectDb();


app.listen(port, () => {
  console.log(`Server Running on port ${port}`);
});


process.on('unhandledRejection', err => {
  console.error('Unhandled Rejection:', err);
  process.exit(1);
});
