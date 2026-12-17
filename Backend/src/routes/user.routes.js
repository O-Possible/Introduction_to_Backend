import { Router } from "express"; 
import { registerUser, loginUser, logoutUser, forgotPassword, resetPassword } from "../controllers/user.controller.js"; // Import the registerUser controller function

const router = Router(); //create a router instance

router.route("/register").post(registerUser);
router.route("/login").post(loginUser);
router.route("/logOut").post(logoutUser);
router.route("/forgot-password").post(forgotPassword);
router.route("/reset-password").post(resetPassword);


export default router;