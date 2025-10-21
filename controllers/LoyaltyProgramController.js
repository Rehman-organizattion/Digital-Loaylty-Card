import asyncHandler from "express-async-handler"
import LoyaltyProgram from "../model/loyaltyProgramSchema.js"
import Business from "../model/businessSchema.js"
import AuthController from "./authController.js";


export default class LoyaltyProgramController extends AuthController {

    static create_loyalty_program = asyncHandler(async (req, res) => {
        try {
            const {
                business_id,
                program_type,
                by_default_discount_precent
            } = req.body

            if (!business_id) {
                res.status(400);
                throw new Error("Business ID is required.");
            }

            if (!program_type) {
                res.status(400);
                throw new Error("Type is to be required.");
            }

            const business = await Business.findById(business_id);

            if (!business) {
                res.status(404);
                throw new Error("Business not found.");
            }

            const existing_program = await LoyaltyProgram.findOne({ business_id, program_type });
            
            if (existing_program) {
                res.status(400);
                throw new Error(`This business already has a '${type}' type loyalty program.`);
            }

            const newProgram = await LoyaltyProgram.create({
                business_id,
                program_type,
                status:true,
                by_default_discount_precent:10
            });

            res.status(201).json(
                this.api_response(
                    201,
                    "Loyalty program created successfully.",
                    newProgram
                )
            )
        } catch (error) {
            res.status(res.statusCode === 200 ? 400 : res.statusCode);
            throw new Error(error.message || "Something went wrong while creating program.");
        }
    })

    
}