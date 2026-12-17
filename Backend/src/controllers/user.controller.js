import { OTP } from "../models/otp.js";
import { User } from "../models/user.model.js";
import { sendVerificationOTP } from "./otp.controller.js";
import bcrypt from "bcrypt";



const Email_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        //Basic validation
        if (!username || !email || !password) {
            return res.status(400).json({ message: "Please provide all required fields" });
        }

        // Validate & normalize email BEFORE touching the database
        const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
        if(!Email_REGEX.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Please provide a valid email addrress"
            });
        }

        //Check if user already exists
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(400).json({ 
                message: "User with this email already exists" 
            });
        }

        //Create new user
        const user = await User.create({ 
            username: username.trim(),
            email:normalizedEmail,
            password,
            loggedIn: false,
            isVerified: false
        });
        try{
            await sendVerificationOTP(user.email);
        } catch (otpError) {
            await User.findByIdAndDelete(user._id);
            throw otpError;
        }
        // await sendVerificationOTP(user.email);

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
        return res.status(500).json({ 
            message: "Internal server error", error: error.message 
        });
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

        //check if the user"s email is verified via OTP
        if (!user.isVerified) {
            return res.status(403).json({
                message: "Please verify your email with the OTP before logging in"
            })
        }

        user.loggedIn = true;
        await user.save();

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
            message: "Internal server error",
            error: error.message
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

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

        if (!normalizedEmail) {
            return res.status(400).json({
                message: "Email is required"
            })
        }

        const user = await User.findOne({ email: normalizedEmail})
        if (!user) {
            // Generic message so attackers can't tell which emails are registered
            return res.status(200).json({
                message: "If an account exist with that email email, a reset code has been sent",
            })
        }

        // 60-second cooldown for password reset request
        const  existingOTP = await OTP.findOne({
            email: normalizedEmail,
            purpose: "reset",
        }).sort({ createdAt: -1 });

        if(existingOTP && Date.now() - new Date(existingOTP.createdAt).getTime() < 60 * 1000) {
                return res.status(429).json({
                    message: "Please wait 60 seconds befoe requesting another rest code"
                });
            }

        //Reuses existing sendVerificationOTP with purpose = "reset"
        await sendVerificationOTP(normalizedEmail, "reset");

        return res.status(200).json({
            message: "If an account exists with email, a reset code has been sent.",
        });
    } catch (error) {
        if (error.statusCode === 400) {
            return res.status(400).json({
                message: error.message
            });
        }
        console.error("Error resending OTP:", error);
        return res.status(500).json({
            message: "failed to resend OTP"
        })
    }
    
}

const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const trimmedOtp = typeof otp === "string" ? otp.trim() : "";

    if (!normalizedEmail || !Email_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ message: "Valid email is required" });
    }

    if (!trimmedOtp || !/^\d{6}$/.test(trimmedOtp)) {
      return res.status(400).json({ message: "A valid 6-digit OTP is required" });
    }

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    const otpRecord = await OTP.findOne({
      email: normalizedEmail,
      otp: trimmedOtp,
      purpose: "reset",
    });

    if (!otpRecord) {
      return res.status(400).json({ message: "Invalid reset code" });
    }

    if (otpRecord.expiresAt < new Date()) {
      await OTP.deleteMany({ email: normalizedEmail, purpose: "reset" });
      return res.status(400).json({ message: "Reset code has expired" });
    }

    // Check if user exist 
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Prevent reusing the current password
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
        return res.status(400).json({
            message: "New password must be different from your current password"
        })
    }

    // Update password (assumes user.model.js hashes it in a pre("save") hook)
    user.password = newPassword;
    user.loggedIn = false;
    await user.save();

    // Remove the used reset OTP
    await OTP.deleteMany({ email: normalizedEmail, purpose: "reset" });

    return res.status(200).json({ message: "Password reset successfully" });
  } catch (error) {
    console.error("Error in resetPassword:", error);
    return res.status(500).json({ message: "Failed to reset password" });
  }
};
export { registerUser, loginUser, logoutUser, forgotPassword, resetPassword };