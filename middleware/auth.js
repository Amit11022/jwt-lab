const jwt = require("jsonwebtoken");

// Authentication middleware
const auth = (req, res, next) => {

    try {

        // Get authorization header
        const authHeader = req.headers.authorization;

        // Check if token is provided
        if (!authHeader) {
            return res.status(401).json
            ({
                message: "Authorization token required"
            });
        }

        // Get token from "Bearer token"
        const token = authHeader.split(" ")[1];

        // Check if token exists
        if (!token) {
            return res.status(401).json
            ({
                message: "Token not found"
            });
        }

        // Verify JWT token
        const decoded = jwt.verify(token,process.env.JWT_SECRET);

        // Store decoded user data in request
        req.user = decoded;

        // Continue to protected route
        next();

    } catch (error) {

        // Token is invalid or expired
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

module.exports = auth;