import asyncHandler from "express-async-handler";
import AuthController from "./authController.js";
import LoyaltyCard from "../model/loyaltyCardSchema.js";
import Business from "../model/businessSchema.js";
import LoyaltyProgram from "../model/loyaltyProgramSchema.js";
import Customer from "../model/customerSchema.js";
import Media from "../model/mediaSchema.js";

export default class LoyaltyCardController extends AuthController {

    static create_loyalty_card = asyncHandler(async (req, res) => {
        try {
            const { business_id, customer_id, loyalty_program_id, } = req.body;
            const file = req.file;

            if (!business_id || !customer_id || !loyalty_program_id) {
                res.status(400);
                throw new Error("Business, Customer, and Loyalty Program IDs are required.");
            }

            const [business, program, customer] = await Promise.all([
                Business.findById(business_id),
                LoyaltyProgram.findById(loyalty_program_id),
                Customer.findById(customer_id)
            ]);

            if (!business) {
                res.status(404);
                throw new Error("Business not found.");
            }

            if (!program) {
                res.status(404);
                throw new Error("Loyalty Program not found.");
            }

            if (!customer) {
                res.status(404);
                throw new Error("Customer not found.");
            }

            const existingCard = await LoyaltyCard.findOne({ business_id, customer_id });
            if (existingCard) {
                res.status(400);
                throw new Error("Loyalty card already exists for this customer and business.");
            }

            const new_card = await LoyaltyCard.create({
                business_id,
                customer_id,
                loyalty_program_id,
                status: true,
            });

            if (file) {
                const relative_path = `uploads/${file.filename}`;

                const media = await Media.create({
                    business_id,
                    file_name: file.originalname,
                    file_path: relative_path,
                    is_deleted: false,
                });

                new_card.picture = {
                    media_id: media._id,
                    file_name: media.file_name,
                    file_path: media.file_path,
                };

                await new_card.save();
            }

            return res
                .status(201)
                .json(this.api_response(201, "Loyalty Card created successfully.", new_card));

        } catch (error) {
            const status =
                res.statusCode && res.statusCode !== 200 ? res.statusCode : 400;
            res.status(status);
            throw new Error(error.message || "Something went wrong");
        }
    });

    

}
