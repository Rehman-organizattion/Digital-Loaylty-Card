import asyncHandler from "express-async-handler";
import Business from "../model/businessSchema.js";
import AuthController from "./authController.js";
import Media from "../model/mediaSchema.js";
import deleteFileIfExists from "../helpers/deleteFileFromServer.js";

export default class businessController extends AuthController {

    static create_business = asyncHandler(async (req, res) => {
        try {
            const { name, description, address, email, phone } = req.body;

            if (!name || !email || !phone || !address) {
                res.status(400);
                throw new Error("Name, email, phone, and address are required.");
            }

            const existing = await Business.findOne({
                $or: [
                    { email: email.toLowerCase() },
                    { phone },
                    { $and: [{ name }, { address }] },
                ],
            });

            if (existing) {
                res.status(409);
                throw new Error(
                    "Business with same email, phone, or name and address already exists."
                );
            }

            const business = await Business.create({
                name,
                description,
                address,
                email: email.toLowerCase().trim(),
                phone: phone.trim(),
            });

            if (req.file) {
                const file = req.file;

                const relative_path = `uploads/${file.filename}`;

                const media = await Media.create({
                    file_name: file.originalname,
                    file_path: relative_path,
                    business_id: business._id,
                });

                business.picture = {
                    media_id: media._id,
                    file_name: media.file_name,
                    file_path: media.file_path,
                };

                await business.save();
            }

            return res
                .status(201)
                .json(this.api_response(201, "Business created successfully", business));

        } catch (error) {
            const status =
                res.statusCode && res.statusCode !== 200 ? res.statusCode : 400;
            res.status(status);
            throw new Error(error.message || "Something went wrong");
        }
    });

    static update_business = asyncHandler(async (req, res) => {
        try {
            const { id } = req.query;
            const { name, description, address, email, phone } = req.body;

            const business = await Business.findById(id);
            if (!business) {
                res.status(404);
                throw new Error("Business not found");
            }

            if (name) business.name = name;
            if (description) business.description = description;
            if (address) business.address = address;
            if (email) business.email = email.toLowerCase().trim();
            if (phone) business.phone = phone.trim();

            if (req.file) {
                // Delete old file if exists
                if (business.picture?.file_path) {
                    deleteFileIfExists(business.picture.file_path);
                }

                const file = req.file;
                const relative_path = `uploads/${file.filename}`;

                // Update or create media entry
                let media;
                if (business.picture?.media_id) {
                    // Update existing media record
                    media = await Media.findByIdAndUpdate(
                        business.picture.media_id,
                        {
                            file_name: file.originalname,
                            file_path: relative_path,
                        },
                        { new: true }
                    );
                } else {
                    // Create new media record
                    media = await Media.create({
                        file_name: file.originalname,
                        file_path: relative_path,
                        business_id: business._id,
                    });
                }

                // Update business picture info
                business.picture = {
                    media_id: media._id,
                    file_name: media.file_name,
                    file_path: media.file_path,
                };
            }

            await business.save();

            return res.status(200).json({
                status: 200,
                message: "Business updated successfully",
                data: business,
            });

        } catch (error) {
            res.status(res.statusCode === 200 ? 500 : res.statusCode);
            throw new Error(error.message || "Something went wrong.");
        }
    });

    static delete_business = asyncHandler(async (req, res) => {
        try {
            const { business_id } = req.query;

            if (!business_id) {
                res.status(400);
                throw new Error("Business ID is required.");
            }

            const business = await Business.findById(business_id);

            if (!business) {
                res.status(404);
                throw new Error("Business not found.");
            }

            await Business.findByIdAndUpdate(business_id, { $set: { status: false } });

            return res.status(200).json(
                this.api_response(200, "Business deleted successfully.")
            );
        } catch (error) {
            res.status(res.statusCode === 200 ? 500 : res.statusCode);
            throw new Error(error.message || "Something went wrong.");
        }
    });

    static business_list = asyncHandler(async (req, res) => {
        try {
            
            const page = parseInt(req.query.page) || 1;
            
            const limit = parseInt(req.query.limit) || 10;
            
            const skip = (page - 1) * limit;

            const role = req.user?.role;
            
            if (!role?.key) {
                res.status(403);
                throw new Error("User role missing or unauthorized.");
            }

            const business_list = await Business.find({
                status: true
            })
                .skip(skip)
                .limit(limit);

            if (!business_list.length) {
                res.status(404);
                throw new Error("Businesses are not available.");
            }

            const total_count = await Business.countDocuments(business_list);

            res.status(200).json(
                this.api_response(200, "Business list fetched successfully.", {
                    page,
                    limit,
                    business_list,
                    total_count,
                })
            );
        } catch (error) {
            res.status(res.statusCode === 200 ? 400 : res.statusCode);
            throw new Error(error.message || "Something went wrong.");
        }
    });

}
