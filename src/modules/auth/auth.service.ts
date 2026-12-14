import { pool } from "../../db";
import bcrypt from 'bcrypt';
import jwt, { type SignOptions } from 'jsonwebtoken';
import config from "../../config";

export const loginUser=async(payload:{
    email:string,
    password:string})=>{
const {email,password}=payload
const user= await pool.query(`
    SELECT * FROM users
    WHERE email=$1`,[email],);
    
if(user.rowCount===0){
    throw new  Error("Invalid Credentials")
}
console.log(user.rows[0].password)
const matchPass=await bcrypt.compare(password,user.rows[0].password)
console.log(matchPass)
if(!matchPass){
    throw new Error("Invalid credentials")
}


const jwtPayload ={
    id:user.rows[0].id,
    role:user.rows[0].role
}
const token=jwt.sign(jwtPayload,config.jwt_secret ,
    {
     expiresIn:(config.jwt_expire_in ??"3d") as NonNullable<SignOptions["expiresIn"]>
    }
    )


return { token, user:{ 
       id:user.rows[0].id,
    name:user.rows[0].name,
    email:user.rows[0].email,
    role:user.rows[0].role,
}};
}