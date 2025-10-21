import dotenv from "dotenv"
import express from "express";
import cors from "cors";

import { connectDB } from "./config/dbConfig.js";


import { serveStaticFiles } from "./middleware/multerMiddleware.js";
import errorHandler from "./middleware/errorMiddleware.js";

// routes

import roleRoutes from "./routes/roleRoutes.js"
import accessRoutes from "./routes/accessRoutes.js"
import configRoutes from "./routes/configRoutes.js"
import businessRoutes from "./routes/businessRoutes.js"
import LoyaltyProgramRoutes from "./routes/LoyaltyProgramRoutes.js"
import LoayaltyCardRoutes from "./routes/LoyaltyCardRoutes.js"
import CustomerRoutes from "./routes/customerRoutes.js"

dotenv.config()

const app = express()

app.use(express.json())

app.use(
    cors({
        origin:"*"
    })
)

// Routes 
app.use("/",accessRoutes)
app.use("/role",roleRoutes)
app.use("/config",configRoutes)
app.use("/business",businessRoutes)
app.use("/loyaltyProgram",LoyaltyProgramRoutes)
app.use("/loyaltyCard",LoayaltyCardRoutes)
app.use("/customer",CustomerRoutes)


app.use("/uploads",serveStaticFiles)

app.use(errorHandler)

const port = process.env.PORT || 3000

connectDB()
.then(() => {
    app.listen(port , () => {
        console.log(`Server running at: ${port}`);
    })
})
.catch((err) => {
    console.log("Error connecting to DB:",err)
})