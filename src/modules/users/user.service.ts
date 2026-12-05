import type { IUser } from "./user.interface";
import { pool } from "../../db";
import bcrypt from "bcrypt";


export const createUserIntoDB= async(payload:IUser)=>{
const {name,email,password,role}=payload;
const hashPassword= await bcrypt.hash(password,9)
const result=await pool.query(`
    INSERT INTO users(name,email,password,role)
    VALUES($1,$2,$3, COALESCE($4,'attendee'))
    RETURNING *`,
[name,email,hashPassword,role || null])
delete result.rows[0].password;
return result;
}