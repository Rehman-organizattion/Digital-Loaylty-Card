import jwt from "jsonwebtoken";

export default class AuthController {
  static api_response(status = 200, message = null, data = null, token = null) {
    var response = {};
    response["status"] = status;
    response["message"] = message;
    if (data) {
      response["data"] = data;
    }
    if (token) {
      response["token"] = token;
    }
    return response;
  }

  static generate_token = (user_id) => {
    return jwt.sign(
      {
        _id: user_id,
      },
      process.env.JWT_SECRET_KEY,
      {
        expiresIn: "1d",
      }
    );
  };
}