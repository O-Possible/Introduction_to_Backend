import { Router } from "express";
import { generateOTP, resendOTP, verifyOTP } from "../controllers/otp.controller.js"; // Import the sendOtp and verifyOtp controller functions


const router = Router();

router.post("/generate-otp", generateOTP);
router.post("/verify-otp", verifyOTP);
router.post("/resend-otp", resendOTP);


export default router;
