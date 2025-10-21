import asyncHandler from "express-async-handler";

import AuthController from "./authController.js";

import Role from "../model/roleSchema.js";

export default class RoleContoller extends AuthController {

    static add_role = asyncHandler(async (req, res) => {
        try {
            const { name, key } = req.body;

            if (!name || !key) {
                res.status(400);
                throw new Error("name and key are to be required");
            }

            const existedRole = await Role.findOne({ name, key, is_active: true });

            if (existedRole) {
                res.status(409);
                throw new Error("Role already exists");
            }

            const role = await Role.create({ name, key, is_active: true });

            res
                .status(201)
                .json(this.api_response(201,"Role created successfully",role));
        } catch (error) {
            res.status(res.statusCode === 200 ? 400 : res.statusCode);
            throw new Error(
                error.message || "Something went wrong while adding role."
            );
        }
    });

    static roles_list = asyncHandler(async (req, res) => {
        try {
            const page = parseInt(req.query.page) || 1;

            const limit = parseInt(req.query.limit) || 10;

            const skip = (page - 1) * limit;

            const roles = await Role.find({ is_active: true })
                .skip(skip)
                .limit(limit);

            const total_count = await roles.length;

            res.status(200).json(
                this.api_response(200, "Active roles fetched successfully", {
                    page,
                    limit,
                    roles,
                    total_count,
                })
            );
        } catch (error) {
            res.status(res.statusCode === 200 ? 400 : res.statusCode);
            throw new Error(
                error.message || "Something went wrong while fetching roles."
            );
        }
    })
}