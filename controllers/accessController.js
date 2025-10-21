import asyncHandler from "express-async-handler"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import speakeasy from "speakeasy"

import AuthController from "./authController.js"

import User from "../model/userSchema.js"
import Role from "../model/roleSchema.js"
import EmailConfig from "../config/EmailConfig.js"
import { getUploadedFilePath } from "../middleware/multerMiddleware.js"


export default class AccessController extends AuthController {

    static root_url = asyncHandler(async (req, res) => {
        return res.status(200).json({
            status: 200,
            message: "System is live. API is working",
        });
    });

    static login = asyncHandler(async (req, res) => {
        try {
            const { email, password } = req.body

            if (!email || !password) {
                res.status(400)
                throw new Error("All fields are required")
            }
            const user = await User.findOne({ email });

            if (!user) {
                res.status(404)
                throw new Error("This user is not exist")
            }
            const check_password = await bcrypt.compare(password, user.password)

            if (!check_password) {
                res.status(401)
                throw new Error("Invalid password")
            }

            const token = this.generate_token(user._id)

            return res.status(200).json(
                this.api_response(
                    200,
                    "Login successfully",
                    {
                        first_name: user.first_name,
                        last_name: user.last_name,
                        email: user.email,
                        is_verified: user.is_verified,
                        auth_enabled: user.auth_enabled,
                        user_img: user.file,
                        role: user.role
                    },
                    token)
            );
        } catch (error) {
            res.status(res.statusCode === 200 ? 500 : res.statusCode);
            throw new Error(error.message || "Something want wrong")
        }
    });

    static enable_two_factor_authentication = asyncHandler(async (req, res) => {
        try {
            const headers_token = req.headers.authorization;

            if (!headers_token || !headers_token.startsWith("Bearer ")) {
                res.status(401);
                throw new Error("Token missing");
            }

            const token = headers_token.split(" ")[1];
            
            const decoded_token = jwt.verify(token, process.env.JWT_SECRET_KEY);

            if (!decoded_token || !decoded_token._id) {
                res.status(401);
                throw new Error("Invalid Token");
            }

            const user = await User.findOne({ _id: decoded_token._id, is_deleted: false });
            
            if (!user) {
                res.status(404);
                throw new Error("User does not exist");
            }

            if (user.auth_enabled === false) {
                const secret = speakeasy.generateSecret({ length: 20 });
                const secret_key = secret.base32;

                user.secret_key = secret_key;
                user.auth_enabled = true;
                await user.save();

                return res.status(200).json(
                    this.api_response(200, "2FA enabled successfully", {
                        secret_key,
                        auth_enabled: user.auth_enabled,
                    })
                );
            } else {
                return res.status(200).json(
                    this.api_response(200, "2FA is already enabled", {
                        auth_enabled: user.auth_enabled,
                    })
                );
            }
        } catch (error) {
            res.status(res.statusCode === 200 ? 500 : res.statusCode);
            throw new Error(error.message || "Something went wrong while enabling 2FA");
        }
    });

    static verify_otp = asyncHandler(async (req, res) => {
        try {

            let { otp_code } = req.body;

            const headers_token = req.headers.authorization;

            if (!headers_token || !headers_token.startsWith("Bearer ")) {
                res.status(401)
                throw new Error("Token missing");
            }
            const token = bearerToken.split(" ")[1];

            const decoded_token = jwt.verify(token, process.env.JWT_SECRET_KEY);

            if (!decoded_token) {
                res.status(401)
                throw new Error("Invalid Token");
            }

            const user = await User.findOne({ _id: decoded_token._id, is_deleted: false });

            if (!user) {
                res.status(404)
                throw new Error("User does not exist");
            }

            const verified = speakeasy.totp.verify({
                secret: user.secret_key,
                encoding: "base32",
                token: otp_code,
                window: 1
            });

            if (!verified) {
                res.status(400)
                throw new Error("Invalid or expired 2FA code");
            }
            return res.status(200).json(
                this.api_response(200, "Google Authenticator verified successfully")
            );
            // }
        } catch (error) {
            res.status(res.statusCode === 200 ? 500 : res.statusCode);
            throw new Error(error.message || "Something want wrong")
        }
    });

    static forget_password = asyncHandler(async (req, res) => {
        const { email } = req.body;

        if (!email) {
            res.status(400);
            throw new Error("Email is required.");
        }

        const user = await User.findOne({
            email: email.toLowerCase(),
            is_verified: true,
            is_deleted: false,
        });

        console.log("user :",user)

        if (!user) {
            res.status(404);
            throw new Error("User not found");
        }

        const token = this.generate_token(user._id);

        console.log("token :",token)

        await EmailConfig.send_email({
            to: email.toLowerCase(),
            subject: "Password Reset Request - Digital Loyalty Card",
            template_name: "resetPassword",
            template_data: {
                name: `${user.first_name} ${user.last_name || ""}`,
            },
        });

        return res.status(200).json(
            this.api_response(
                200,
                "Password Reset email sent successfully",
                {},
                token
            )
        );
    });

    static reset_password = asyncHandler(async (req, res) => {
        try {

            const { token, new_password } = req.body

            if (!token || !new_password) {
                res.status()
                throw new Error("Token and new password is required.")
            }

            let decoded_token;

            try {
                decoded_token = jwt.verify(token, process.env.JWT_SECRET_KEY);
            } catch (err) {
                res.status(401)
                throw new Error("Invalid or expired token")
            }

            const user = await User.findById(decoded_token._id);
            if (!user) {
                res.status(404);
                throw new Error("User not found");
            }

            const hashed_password = await bcrypt.hash(new_password, 10);

            user.password = hashed_password;

            await user.save();

            return res
                .status(200)
                .json(
                    this.api_response(
                        200,
                        "Password has been reset successfully!Now proceed with new password"
                    )
                );
        } catch (error) {
            res.status(res.statusCode === 200 ? 400 : res.statusCode);
            throw new Error(
                error.message || "Something went wrong while adding reservation."
            );
        }
    })

    static validate = asyncHandler(async (req, res) => {
        try {
            if (!req.headers.authorization || !req.headers.authorization.startsWith("Bearer ")) {
                res.status(401)
                throw new Error("Authorization headers missing.")
            }

            const token = req.headers.authorization.split(" ")[1];

            let decoded;
            try {
                decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
            } catch (err) {
                res.status(401);
                throw new Error("Invalid or expired token");
            }

            const user = await User.findOne({
                _id: decoded._id,
                is_deleted: false,
            });

            if (!user) {
                res.status(404);
                throw new Error("User not found");
            }

            if (!user.is_verified) {
                res.status(403);
                throw new Error("User not verified");
            }

            let role_exists = null

            if (user.role?.key) {
                role_exists = await Role.findOne(
                    {
                        key: user.role.key
                    }
                )
            }
            else if (user.role_id) {
                role_exists = await Role.findById(user.role_id)
            }

            const new_token = this.generate_token(user._id)

            const payload = {
                id: user._id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                user_img: user.file || "",
                role: {
                    key: role_exists?.key || "",
                    name: role_exists?.name || "",
                }
            };

            return res
                .status(200)
                .json(this.api_response(200, "Validated!", payload, new_token));



        } catch (error) {
            res.status(res.statusCode === 200 ? 400 : res.statusCode);
            throw new Error(
                error.message || "Something went wrong during validation"
            );
        }
    })

    static disable_two_factor_authentication = asyncHandler(async (req, res) => {
        try {
            const headers_token = req.headers.authorization;

            if (!headers_token || !headers_token.startsWith("Bearer ")) {
                res.status(401);
                throw new Error("Token missing");
            }

            const token = headers_token.split(" ")[1];

            const decoded_token = jwt.verify(token, process.env.JWT_SECRET_KEY);

            if (!decoded_token || !decoded_token._id) {
                res.status(401);
                throw new Error("Invalid Token");
            }

            const user = await User.findOne({
                _id: decoded_token._id,
                is_deleted: false,
            });

            if (!user) {
                res.status(404);
                throw new Error("User not found");
            }

            if (user.auth_enabled === false) {
                return res.status(200).json(
                    this.api_response(200, "2FA is already disabled", {
                        auth_enabled: user.auth_enabled,
                    })
                );
            }

            user.auth_enabled = false;
            user.secret_key = "";
            await user.save();

            return res.status(200).json(
                this.api_response(200, "2FA disabled successfully", {
                    auth_enabled: user.auth_enabled,
                })
            );

        } catch (error) {
            res.status(res.statusCode === 200 ? 500 : res.statusCode);
            throw new Error(error.message || "Something went wrong while disabling 2FA");
        }
    });

    static update_profile = asyncHandler(async (req, res) => {
        try {

            const { first_name, last_name, password } = req.body

            const file = req.file

            if (!first_name && !last_name && !file && !password) {
                res.status(409);
                throw new Error("Nothing is provided to update");
            }

            const login_user_id = req.user?._id

            if (!login_user_id) {
                res.status(404);
                throw new Error("Login user id not found");
            }

            const updated_data = {}

            if (first_name) updated_data.first_name = first_name
            if (last_name) updated_data.last_name = last_name
            if (file) updated_data.file = getUploadedFilePath(file)

            if (password) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(password, salt);
                updated_data.password = hashedPassword;
            }

            const updated_user = await User.findByIdAndUpdate(
                login_user_id,
                updated_data,
                { new: true }
            );

            return res
                .status(200)
                .json(
                    this.api_response(
                        200, 
                        "Profile updated successfully."
                    ));

        } catch (error) {
            res.status(res.statusCode === 200 ? 400 : res.statusCode);
            throw new Error(error.message || "Something went wrong while disabling 2FA");
        }
    })
}