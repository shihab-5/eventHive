import type { Application, Request, Response } from "express";
import express from 'express';

const app :Application = express()

app.use(express.json())
app.use(express.text())
app.use(express.urlencoded({extended:true}))

// app.use('/api/v1/user',)

app.get('/',(req:Request,res:Response)=>{
    res.status(200).json({
        success: true,
        message:"server is running"
    })
})

export default app;