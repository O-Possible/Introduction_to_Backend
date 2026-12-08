import { User } from "../models/user.model.js";

const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        //Basic validation
        if (!username || !email || !password) {
            return res.status(400).json({ message: "Please provide all required fields" });
        }

        //Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User with this email already exists" });
        }

        //Create new user
        const user = await User.create({ 
            username,
             email:email.toLowerCase(),
            password,
            loggedIn: false,
        });
        return res.status(201).json({
            message: "User registered successfully", 
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            },
        });
    } catch (error) {
        console.error("Error registering user:", error);
        return res.status(500).json({ message: "Internal server error", error: error.message });
    }
};


const loginUser = async (req, res) => {
    try {
        //if the usser already exists 
        const { email, password } = req.body

        const user = await User.findOne({ 
            email: email.toLowerCase()
        });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        //check if the password is correct
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ 
                message: "Invalid credentials" 
            });
        }
        res.status(200).json({
            message: "User logged in successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.error("Error logging in user:", error);
        return res.status(500).json({ 
            message: "Internal server error"
            , error: error.message
             });
    }
};

const logoutUser = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ 
            email: email.toLowerCase() 
        });

        if (!user) {
            return res.status(404).json({ 
                message: "User not found" 
            });
        }

        // Update the user's logged-in status
        user.loggedIn = false;
        await user.save();

        return res.status(200).json({ 
            message: "User logged out successfully" 
        });
        
    } catch (error) {
        console.error("Error logging out user:", error);
        return res.status(500).json({ 
            message: "Internal server error", error: error.message 
        });
    }
};

export { registerUser, loginUser, logoutUser };