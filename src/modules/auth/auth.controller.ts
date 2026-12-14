import type { Request, Response } from "express";
import { loginUser } from "./auth.service";
import sendResponse from "../../utils/sendResponse";

export const signInUser= async(req:Request,res:Response)=>{
    const result=await loginUser(req.body);

    sendResponse(res,{
        statusCode:200,
        success:true,
        message:"Login successful",
        data:result,
    
    })
}