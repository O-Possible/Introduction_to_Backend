import { Router } from "express"; 
import { registerUser, loginUser, logoutUser } from "../controllers/user.controller.js"; // Import the registerUser controller function

const router = Router(); //create a router instance

router.route("/register").post(registerUser);
router.route("/login").post(loginUser);
router.route("/logOut").post(logoutUser);

export default router;