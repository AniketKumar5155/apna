import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
dotenv.config();

import type { Request, Response } from "express"

const app = express()
app.use(cors());
app.use(helmet());

app.get("/",(_req: Request, res: Response)=>{
    res.send("Server is running!")
});

app.listen(process.env.PORT, () => {
    console.log("Server is running on localhost:3000")
})
