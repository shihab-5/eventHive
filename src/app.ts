import type { Application, Request, Response } from "express";
import express from 'express';
import { userRoute } from "./modules/users/user.route";
import { singInRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/events/event.router";
import { bookingRoute } from "./modules/bookings/booking.router";

const app :Application = express()
const cors=require('cors')

app.use(express.json())
app.use(express.text())
app.use(express.urlencoded({extended:true}))
app.use(cors);

// app.use('/api/v1/user',)
app.use('/api/v1/auth/signup',userRoute)
app.use('/api/v1/auth/login',singInRoute)
app.use('/api/v1/events',eventRoute)
app.use('/api/v1/bookings',bookingRoute)

app.get('/',(req:Request,res:Response)=>{
    res.status(200).json({
        success: true,
        message:"server is running"
    })
})

export default app;