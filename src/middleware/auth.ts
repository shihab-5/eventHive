import type { NextFunction, Request, Response } from "express";
import jwt from 'jsonwebtoken';
import config from "../config";


const auth=async(req:Request,res:Response,next:NextFunction)=>{
const token=req.headers.authorization;

console.log(token)
 const decode=jwt.verify(
    token as string,
    config.jwt_secret
) 
console.log(decode)
req.user=decode;
next()
}

export default auth;