import asyncHandler from "express-async-handler";
import Customer from "../model/customerSchema.js";
import Business from "../model/businessSchema.js";
import AuthController from "./authController.js";

export default class CustomerController extends AuthController {
  static add_customer = asyncHandler(async (req, res) => {
    try {
      const { first_name, last_name, phone, email, business_id } = req.body;

      if (!first_name || !phone || !business_id) {
        res.status(400);
        throw new Error("First name, phone, and business_id are required.");
      }

      const business_exists = await Business.findById(business_id);
      if (!business_exists) {
        res.status(404);
        throw new Error("Business not found.");
      }

      const existing_customer = await Customer.findOne({ phone, business_id });
      if (existing_customer) {
        res.status(400);
        throw new Error("Customer with this phone already exists for this business.");
      }

      const new_customer = await Customer.create({
        first_name,
        last_name,
        phone,
        email,
        business_id,
      });

      return res
        .status(201)
        .json(this.api_response(201, "Customer added successfully.", new_customer));
    } catch (error) {
      res.status(res.statusCode === 200 ? 400 : res.statusCode);
      throw new Error(error.message || "Something went wrong while creating customer.");
    }
  });
}
