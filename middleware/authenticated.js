

import jwt from "jsonwebtoken";
import { verifyEmail } from "../emailVerify/verifyEmail.js";
import { Session } from "../models/sessionModel.js";
import { User } from "../models/user.js";

export const isAuthenticated = async (req, res, next) => {
    try{
        const authHeader = req.headers.authorization;
        let decoded;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }
        const token = authHeader.split(" ")[1];
        try {
             decoded = jwt.verify(token, process.env.JWT_SECRET);
            
        } catch (error) {
            if (error.name === "TokenExpiredError") {
                return res.status(401).json({
                    success: false,
                    message: "Token expired"
                });
            }
            return res.status(401).json({
                success: false,
                message: "Invalid token"
            });
        }
       const user = await User.findById(decoded.id)
       if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        req.user = user;
        req.id = user._id;
        next();
    }catch(error){ 
        console.error(error);
        res.status(500).json({
            success: false,
            message:"Internal server error"
        })
    }

}

export const isAdmin = async (req, res, next) => {
    try {
       if(req.user && req.user.role === "admin") {
            next();
        } else {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin only."
            });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}