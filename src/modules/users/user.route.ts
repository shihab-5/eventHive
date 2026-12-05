import { Router, type Request, type Response} from "express";
import { signupUser } from "./user.controller";

const router = Router()

router.post('/',signupUser)
// router.post('/',async (req:Request,res:Response)=>{
//    const result= req.body;
//    console.log(result);
//    res.status(201).json({
//     success:true,
//     message:"created",
//    })
// })

export const userRoute =router;