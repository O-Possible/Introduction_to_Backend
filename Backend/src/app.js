import express from "express";

const app = express();   //create an express app
app.use(express.json()); //middleware to parse incoming JSON requests


 import userRouter from "./routes/user.routes.js"; // Import the user routes


// routes declaration
 app.use("/api/v1/users", userRouter); // Use the user routes for any requests starting with /api/v1/users


//example route: http://localhost:3000/api/v1/users/register




export default app;
