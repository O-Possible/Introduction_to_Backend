import { OTP } from "../models/otp.js";  
import crypto from "crypto";
import { User } from "../models/user.model.js";
import { sendEmail } from "../utils/sendEmail.js"; // Import the sendEmail utility function
// import nodemailer from "nodemailer";

// //configure nodemailer transporter using environment variables
// const transporter = nodemailer.createTransport({
//   host: process.env.NODEMAILER_HOST,
//   port: process.env.NODEMAILER_PORT,
//   secure: false,
//   auth: {
//     user: process.env.NODEMAILER_USER,
//     pass: process.env.NODEMAILER_PASS
//   }
// });

// const Email_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email validation regex;

// //Generate, store and email a 6 digit OTP to the user
// export const generateOTP = async (req, res) => {
//     const rawEmail = req.body.email;
//     const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

//     //1. Validate the email input
//     if (!email || !Email_REGEX.test(email)) {
//         return res.status(400).json({ 
//             message: "Invalid email address"
//         });
//     }
    
//     //2. remove any existing OTP for the email to ensure only one valid OTP exists at a time
//     await OTP.deleteMany({ email });

//     //3. Generate a 6-digit OTP and 5-minute expiration time
//     const otp = crypto.randomInt(100000, 999999).toString();
//     const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // OTP expires in 5 minutes

//     //4. Save the new OTP to the database
//     const newOTP = new OTP({ email, otp, expiresAt });
//     await newOTP.save();    

//     //5. Send the OTP to the user's email
//     const mailOptions = {
//         from: process.env.NODEMAILER_USER,
//         to: email,
//         subject: "Your OTP Code",
//         text: `Your OTP code is: ${otp}`
//     };

//     try {
//         await transporter.sendMail(mailOptions);
//         res.status(200).json({ 
//             message: "OTP sent successfully" 
//         });
//     } catch (error) {
//         console.error("Error sending OTP:", error);
//         res.status(500).json({ 
//             message: "Failed to send OTP" 
//         });
//     }
    
// };

const Email_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email validation regex
const OTP_REGEX = /^\d{6}$/; // Regex to validate a 6-digit OTP

//Generate, store and email a 6 digit OTP to the user for verify email, reset Passwword
export const sendVerificationOTP = async (rawEmail, purpose = "verify") => {   
    
    const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

    //1. Validate the email input
    if (!email || !Email_REGEX.test(email)) {
       const error = new Error(
        "Invalid email address"
       ); error.statusCode = 400;
       throw error
    }
    

    //2. remove any existing OTP for the email to ensure only one valid OTP exists at a time
    await OTP.deleteMany({ email, purpose });

    //3. Generate a 6-digit OTP and 5-minute expiration time
    const otp = crypto.randomInt(0, 1000000).toString().padStart(6, "0");
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // OTP expires in 5 minutes

    //4. Save the new OTP to the database
    const newOTP = new OTP({ email, otp, expiresAt, purpose });
    await newOTP.save(); 
      

    //5. Send the OTP to the user's email
   const isReset = purpose === "reset";
   const subject = isReset ? "Password Reset Code" : "Your OTP Code";
   const text = isReset ? `Your password reset code is: <strong>${otp}</strong>. It expires in 5 minutes.`
            : `Your OTP code is: <strong>${otp}</strong>`;
    const html = isReset  
            ? `<p>Your password reset code is: <strong>${otp}</strong></p><p>This code will expire in 5 minutes.</p>`
            : `<p>Your OTP code is: <strong>${otp}</strong></p><p>This code will expire in 5 minutes.</p>`;
   
    await sendEmail(
        email, 
        subject,
        text,
        html
    ); //it expires in 5 minutes
   
};


// Generate, store and email a 6-digit OTP to the user
export const generateOTP = async (req, res) => {
    try{
        await sendVerificationOTP(req.body.email);
        return res.status(200).json({
            message:  "OTP sent successfully"
        });
    } catch (error) {
        if (error.statusCode === 400) {
            return res.status(400).json({
                message: error.message
        });
        }
        console.error("Error generating OTP:", error);
        return res.status(500).json({
            message: "Failed to generate OTP"
        })
    }
};


//Verify the OTP provided by the user and mark the user verified
export const verifyOTP = async (req, res) => {
    try {
        const rawEmail = req.body.email;
        const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
        const rawOtp = req.body.otp;
        const otp = typeof rawOtp === "string" ? rawOtp.trim() : "";

        //1. Validate the email and OTP inputs
       if (!email || !otp) { 
            return res.status(400).json({ 
                message: "Email and OTP are required"
            });
       }
        if (!email || !Email_REGEX.test(email)) {
            return res.status(400).json({ 
                message: "Invalid email address"
            });
        }

        if (!otp || !OTP_REGEX.test(otp)) {
            return res.status(400).json({ 
                message: "Invalid OTP" 
            });
        }

        //2. Check if the OTP exists and is not expired
        const existingOTP = await OTP.findOne({ 
            email, 
            otp,
            expiresAt: { $gt: new Date() } // Ensure the OTP is not expired 
        });
        if (!existingOTP) {
            return res.status(400).json({ 
                message: "Invalid or expired OTP" 
            });
        }

        //3. Delete the used OTP from the database
        await OTP.deleteOne({ _id: existingOTP._id });

        const updatedUser = await User.findOneAndUpdate(
            { email },
            { $set: { isVerified: true } },
            { new: true }
        );

        if (!updatedUser) {
            res.status(404).json({
                message: "User not found"
            })
        }
        return res.status(200).json({ 
            message: "OTP verified successfully" 
        });
    } catch (error) {
        console.error("Error verifying OTP:", error);
        res.status(500).json({ 
            message: "Failed to verify OTP" 
        });
    }
};


//Resend OTP
export const resendOTP = async (req, res) => {
    try {
        const { email } = req.body;

            if(!email) {
                return res.status(400).json({
                    message: "Email is required"
                });
            }
        const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
        
        const user = await User.findOne({email: normalizedEmail })
            if(!user) {
                return res.status(404).json({
                    message: "User not found"
                    })
                }
            if (user.isVerified) {
                return res.status(400).json({
                    message: "Email is already verified"
                })
            }
        //Prevent rapid repeated request (60-second cooldown)
        const existingOTP = await OTP.findOne({ email: normalizedEmail }).sort({ creatAt: -1});
            if(existingOTP && Date.now() - new Date(existingOTP.createdAt).getTime() < 60 * 1000) {
                return res.status(429).json*({
                    message: "Please wait 60 seconds befor requesting OTP"
                });
            }
        await sendVerificationOTP(normalizedEmail);

        return res.status(200).json({
            message: "A new OTP has been sent to your email",
        });
    } catch (error) {
        if (error.statusCode === 400) {
            return res.status(400).json({
                message: error.message
            });
        }
        console.error("Error resending OTP:", errror);
        return res.status(500).json({
            message: "failed to resend OTP"
        })
    }
};
