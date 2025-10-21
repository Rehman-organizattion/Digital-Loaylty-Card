import asyncHandler from "express-async-handler"
import AppConfig from "../model/appConfigSchema.js"

import AuthController from "./authController.js";

export default class ApppConfig extends AuthController {
    static add_config = asyncHandler(async (req, res, next) => {
        try {
            const { key, value, description,sender_email } = req.body;

            if (!key || !value) {
                res.status(400);
                throw new Error("Key and value are required.");
            }

            const existing_key = await AppConfig.findOne({ key, value });

            if (existing_key) {
                res.status(409);
                throw new Error("Key and value already exists in the database.");
            }

            const new_config = await AppConfig.create({
                key,
                value,
                description,
                sender_email
            });

            return res
                .status(201)
                .json(this.api_response(201, "Config added successfully", new_config));
        } catch (error) {
            res.status(res.statusCode === 200 ? 400 : res.statusCode);
            throw new Error(
                error.message || "Something went wrong while updating waitlist."
            );
        }
    });
}