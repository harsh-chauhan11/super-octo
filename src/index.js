import "dotenv/config";
import mongoose from "mongoose";
import { DB_NAME } from "./constants.js";
import connectDB from "./db/index.js";
import { app } from "./app.js";

connectDB()
.then(()=>{
    app.on("ERROR", (error)=>{
        console.log("ERROR: ",error);
        throw error
    })
    app.listen(process.env.PORT || 8000, ()=>{
        console.log(`Server is running on port: ${process.env.PORT}`);
    })
})
.catch((error)=>{
    console.log("MongoDB connection failed!!!", error);    
})