import dotenv from "dotenv"; 
import connectDB from "./config/database.js"; // Import the connectDB function from the database.js file
import app from "./app.js"; // Import the Express app from the app.js file

dotenv.config ({
    path: ".env"
});  //load environment variables from .env file

const startServer = async () => {
    try {
        await connectDB(); // Call the connectDB function to connect to the database
       
        app.on("error", (err) => {
            console.log("Error occurred in the server:", err);
            throw err; // Rethrow the error to be caught by the outer try-catch block
        });
        
    
            app.listen(process.env.PORT || 3000, () => {
                console.log(`Server is running on port ${process.env.PORT || 3000}`);
        });
        
    } catch (error) { 
        console.log("MOngoDB connection failed:", error);
    }
}

startServer(); // Start the server and connect to the database