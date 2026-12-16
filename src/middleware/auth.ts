import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from "../config";
import { pool } from "../db";
import sendResponse from "../utils/sendResponse";

type Role="organizer"|"attendee"
const auth=(...roles:Role[])=>{
return async(req:Request,res:Response,next:NextFunction)=>{
try{
 const token=req.headers.authorization;

      if (!token) {
   return sendResponse(res,{
        statusCode:401,
        success:false,
        message:"Unauthorized access"
        });
      }
console.log("from middleware",token)
 const decode=jwt.verify(
    token as string,
    config.jwt_secret
) as JwtPayload
console.log(decode)
req.user=decode;
const user=await pool.query(`
    SELECT * FROM users
    WHERE id=$1`,[decode.id])

if(user.rowCount===0){

    return sendResponse(res,{
        statusCode:404,
        success:false,
        message:"user not found"
    })
}
if(!roles.includes(user.rows[0].role)&& roles.length){
       return sendResponse(res, {
            statusCode: 401,
            success: false,
            message: "Unauthorized access!",
            error:[{
            field:"role base authorization",
            message: "You are not authorized to access this resource."            }]
        });
}

next()    
}
catch(error){
     if (error instanceof jwt.JsonWebTokenError) {
        return sendResponse(res, {
            statusCode: 401,
            success: false,
            message: "Invalid token"
        });
    }
    next(error)
}
   
}}

export default auth;