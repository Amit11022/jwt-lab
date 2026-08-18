const mongoose = require("mongoose");

// Create user schema
const userSchema = new mongoose.Schema(
    {
        // User name
        name: {
            type: String,
            required: true
        },

        // User email
        email: {
            type: String,
            required: true,
            unique: true
        },

        // Hashed user password
        password: {
            type: String,
            required: true
        }
    },

    // Automatically add createdAt and updatedAt
    {
        timestamps: true
    }
);

// Create User model
const User = mongoose.model("User", userSchema);

// Export User model
module.exports = User;