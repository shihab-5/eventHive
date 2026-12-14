import type { Request, Response } from "express";
import { createUserIntoDB } from "./user.service";
import sendResponse from "../../utils/sendResponse";

export const signupUser =async(req:Request,res:Response)=>{
    try{
    // console.log(req.body)
        const result=await createUserIntoDB(req.body);
        console.log("result",result.rows[0]);
        sendResponse(res,{
            statusCode:201,
            success:true,
            message:"user registered successfully",
            data:result.rows[0]
        })

    }
    catch(error:any){
        console.log(error)
        if(error.code==="23505"){
            sendResponse(res,{
                statusCode:409,
                success:false,
                message:"email registration failed",
                error:[{
                    field:"Email",
                    message:"email already registered"
                }]
            })
        }
        else{
           sendResponse(res,{
            statusCode:400,
            success:false,
            message:"Validation failure",
            error:[   {
      "field": "signup",
      "message": "Something went wrong during registration"
    }],
         })  
        }
        
    }

}