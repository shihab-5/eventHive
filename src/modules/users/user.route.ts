import { Router, type Request, type Response} from "express";
import { signupUser } from "./user.controller";

const router = Router()

router.post('/',signupUser)

export const userRoute =router;