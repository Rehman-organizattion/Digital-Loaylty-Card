import asyncHandler from "express-async-handler";

import jwt from "jsonwebtoken";

import User from "../model/userSchema.js";

const VerifyJWT = asyncHandler(async (req, res, next) => {
    try {
        const token = req.header("Authorization").split(" ")[1];

        if (!token) {
            res.status(401);
            throw new Error("Token is missing");
        }

        const decoded_token = jwt.verify(token, process.env.JWT_SECRET_KEY);

        if (!decoded_token) {
            res.status(401);
            throw new Error("Token not verified");
        }

        const user = await User.findById(decoded_token._id)
        
        req.user = user;

        next();
    } catch (error) {
        throw new Error("Token is not to be verified")
    }
});

export default VerifyJWT;