import mongoose, { Schema } from "mongoose";

const otpSchema = new Schema(
    {
        email: {
            type: String,
            required: true,
            lowercase: true,
            unique: true,
            trim: true,
        },
        otp: {
            type: String,
            required: true
        },
        expiresAt: {
            type: Date,
            default: Date.now,
            index: { expires: '5m' }, // OTP expires after 5 minutes
            TTL: 300 // Time to live in seconds (5 minutes)
        },
       purpose: {
            type: String, 
            enum: ["verify","reset"],
            default: "verify,"
       }
    },
    {
        timestamps: true
    }
);

export const OTP = mongoose.model("OTP", otpSchema);