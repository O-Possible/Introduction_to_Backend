import { Post } from "../models/post.model.js";


// Create a new post
const createPost = async (req, res) => {
    try {
        const { name, description, age } = req.body;

        // Validate the input fields
        if (!name || !description || !age) {
            return res.status(400).json({
                 message: "All fields are required" 
                });
            }
            // Create a new post instance
            const newPost = await Post.create({ name, description, age });
            res.status(201).json(
                { message: "Post created successfully", 
                post: newPost }     
            );
        
    } catch (error) {
        res.status(500).json({
            message: "Server error", 
            error: error.message 
        });
    }
};


// read all posts
const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find();
        res.status(200).json(posts);
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message 
        });
    }
};


// read a single post
const getPostById = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }
        res.status(200).json(post);
    } catch (error) {
        res.status(500).json({
            message: "Server error", 
            error: error.message 
        });
    }
};


//update a post
const updatePost = async (req, res) => {
    try {  
        //basic validation to check if the request body is empty

        // if (!req.body) {
        //     return res.status(400).json({
        //         message: "Request body is empty"
        //     });
        // }

        if(Object.keys(req.body).length === 0) {
            return res.status(400).json({
                message: "No data provided for update"
            });
        }
        const updatedPost = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updatedPost) {
            return res.status(404).json({
                message: "Post not found"
            });
        }
        res.status(200).json({
            message: "Post updated successfully",
            post: updatedPost
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


//delete a post
const deletePost = async (req, res) => {
    try {
        const deletedPost = await Post.findByIdAndDelete(req.params.id);
        if (!deletedPost) {
            return res.status(404).json({
                message: "Post not found"
            });
        }
        res.status(200).json({
            message: "Post deleted successfully",
            post: deletedPost
        });
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


export { createPost, getAllPosts, getPostById, updatePost, deletePost };