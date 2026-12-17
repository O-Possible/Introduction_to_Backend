import express from "express";
import userRouter from "./routes/user.routes.js"; // Import the user routes
import postRouter from "./routes/post.routes.js"; // Import the post routes
import otpRouter from "./routes/otp.routes.js"; //

const app = express();   //create an express app
app.use(express.json()); //middleware to parse incoming JSON requests

// routes declaration
 app.use("/api/v1/users", userRouter); // Use the user routes for any requests starting with /api/v1/users
 app.use("/api/v1/posts", postRouter); // Use the post routes for any requests starting with /api/v1/posts
 app.use("/api/v1/otp", otpRouter); // Use the 


//example route: http://localhost:3000/api/v1/users/register




export default app;
