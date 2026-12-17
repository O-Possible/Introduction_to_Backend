import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new Schema(
    {
        username:{
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowerCase: true,
            minLength: 3,
            maxLength: 30
        },
        
        email:{
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowerCase: true,
        },  
      
        password:{
            type: String,
            required: true, 
            minLength: 6,   
            maxLength: 255
        },

        loggedIn:{
            type: Boolean,
            default: false
        },

        isVerified: {
            type: Boolean,
            default: false
        }
    },

    {
        timestamps: true
    }
);

// Hash the password before saving the user document
userSchema.pre("save", async function() {
    if (!this.isModified("password")) {
        return ;
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt)
    ;
});

// Compare the provided password with the hashed password in the database
userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model("User", userSchema);