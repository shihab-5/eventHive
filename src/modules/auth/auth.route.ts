import { Router } from "express";
import { signInUser } from "./auth.controller";

 const router=Router()


 router.post('/',signInUser)

 export const singInRoute=router;