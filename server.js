const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");

const User = require("./models/User");
const auth = require("./middleware/auth");

dotenv.config();

const app = express();


// Parse JSON data
app.use(express.json());


// Connect MongoDB
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected");
    })
    .catch((error) => {
        console.log("MongoDB connection error:", error);
    });


// Test route
app.get("/", (req, res) => {

    res.json({
        message: "JWT API is running"
    });
});

// Register API
app.post("/api/register", async (req, res) => {

    try {

        // Get data from request body
        const { name, email, password } = req.body || {};

        // Check name
        if (!name) {
            return res.status(400).json
            ({
                message: "Name is required"
            });
        }

        // Check email
        if (!email) {
            return res.status(400).json
            ({
                message: "Email is required"
            });
        }

        // Check password
        if (!password) {
            return res.status(400).json
            ({
                message: "Password is required"
            });
        }

        // Check if email already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {

            return res.status(400).json
            ({
                message: "Email already registered"
            });

        }

        // Hash password
        const hashedPassword = await bcrypt.hash(
            password,
            10
        );

        // Create new user
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        // Send response
        res.status(201).json({

            message: "User registered successfully",

            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {

        res.status(500).json
        ({
            message: "Server error",
            error: error.message
        });
    }
});


// Login API
app.post("/api/login", async (req, res) => {

    try {

        // Get email and password
        const { email, password } = req.body || {};

        // Check email
        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        // Check password
        if (!password) {
            return res.status(400).json({
                message: "Password is required"
            });
        }

        // Find user by email
        const user = await User.findOne({ email });

        if (!user) {

            return res.status(401).json
            ({
                message: "Invalid email or password"
            });

        }


        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {

            return res.status(401).json
            ({
                message: "Invalid email or password"
            });
        }

        // Create JWT token
        const token = jwt.sign(

            {
                id: user._id,
                email: user.email
            },

            process.env.JWT_SECRET,

            {
                expiresIn: "1h"
            }
        );

        // Send token
        res.json({

            message: "Login successful",

            token: token
        });

    } catch (error) {

        res.status(500).json
        ({
            message: "Server error",
            error: error.message
        });
    }
});

// Protected profile API
app.get("/api/profile", auth, async (req, res) => {

    try {

        // Find logged-in user
        const user = await User.findById(req.user.id)
            .select("-password");

        // Check user
        if (!user) {

            return res.status(404).json
            ({
                message: "User not found"
            });

        }

        // Send profile
        res.json
        ({

            message: "Profile fetched successfully",

            user: user
        });

    } catch (error) {

        res.status(500).json
        ({
            message: "Server error",
            error: error.message
        });
    }
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(`Server running on port ${PORT}`);

});