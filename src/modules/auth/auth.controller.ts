import type { Request, Response } from "express";
import { loginUser } from "./auth.service";
import sendResponse from "../../utils/sendResponse";

export const signInUser= async(req:Request,res:Response)=>{
  try{
     const result=await loginUser(req.body);
    if(result.status==="invalid"){
        return sendResponse(res,{
    statusCode:403,
    success:false,
    message:"validation failure", 
    error:
    {
      field: "login",
      message: " invalid email or password"
    }
        });
    }
    sendResponse(res,{
        statusCode:200,
        success:true,
        message:"Login successful",
        data:result,
    
    })
  }
     catch(error:any){
            console.log(error)
        sendResponse(res,{
       statusCode:500,
       success:false,
       message:"Internal server error"
       
        })
    }
   
}