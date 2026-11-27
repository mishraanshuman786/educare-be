import type { NextFunction, Request, Response } from "express";
import { success, ZodError } from "zod";
import { ApiError } from "../utils/ApiError";
import { env } from "../config/env";

export function notFoundHandler(req:Request, res:Response){
    res.status(404).json({success:false,message: `Route not found: ${req.method} ${req.originalUrl}`});

}

export function errorHandler(err:unknown,_req:Request,res:Response,_next:NextFunction){
    if(err instanceof ZodError){
        return res.status(400).json({
            success:false,
            message:"Validation Failed!",
            errors: err.issues.map((i)=>({field: i.path.join("."),message: i.message}))
        });
    }

    if(err instanceof ApiError){
        return res.status(err.statusCode).json({success:false,message:err.message});
    }

    console.error(err);

    res.status(500).json({
        success:false,
        message:"Internal Server Error!",
        ...(env.NODE_ENV==="development" && {debug: err instanceof Error? err.message: String(err)})
    });

}