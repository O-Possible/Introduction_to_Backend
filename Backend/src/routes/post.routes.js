import { Router } from "express";
import{ createPost, getAllPosts, getPostById, updatePost, deletePost } from "../controllers/post.controller.js";

const router = Router();

router.route("/create").post(createPost);
router.route("/getAll").get(getAllPosts);
router.route("/getPostById/:id").get(getPostById);
router.route("/updatePost/:id").patch(updatePost);
router.route("/deletePost/:id").delete(deletePost);



export default router;
