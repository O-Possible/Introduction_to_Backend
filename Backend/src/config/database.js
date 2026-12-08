import mongoose from "mongoose";
// const connectDB = async () => {
//  try {
//     const connectionInstance = await mongoose.Connection
//   (`${process.env.MONGODB_URI}`)
//   console.log(`MongoDB connected: ${connectionInstance.connection.host}`);

//  } catch (error) { 
//   console.error("Error connecting to MongoDB:", error);
//   process.exit(1); // Exit the process with an error code
//  }
// };


const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error}`);
    process.exit(1);
  }
};

export default connectDB;