import type { Request, Response } from "express";
import { eventService } from './event.service';
import sendResponse from "../../utils/sendResponse";
import type { JwtPayload } from "jsonwebtoken";

const createEvent=async(req:Request,res:Response)=>{
    try{
        console.log("from controller",req.user)
    const result= await eventService.createEventIntoDB( req.body,req.user! );
    console.log("final res of event post",result)
    sendResponse(res,{
        statusCode:201,
        success:true,
        message:"Event created Successfully",
        data:result
    }
    )

    }
    catch(error:any){
        console.log(error)
        sendResponse(res,{
            statusCode:400,
            success:false,
            message:"Validation failure",
            error:[{
                    field:"events",
                    message:"Event info is required"
                } ]

            
        })

    }

}
const getallEvents=async(req:Request,res:Response)=>{
 try{
          const result=await eventService.getallEventsFromDB()
  
    sendResponse(res,{
        statusCode:200,
        success:true,
        message:"Events retrieved successfully",
        data:result,
    }
    )
    }
    catch(error:any){
        sendResponse(res,{
       statusCode:500,
       success:false,
       message:"Internal server error"
        })
    }
}

const getSingleEventById=async(req:Request,res:Response)=>{
   try{
      const {id}=req.params
    const result=await eventService.getSingleEventsFromDb(id as string);
   
    if(!result){
        sendResponse(res,{
        statusCode:404,
        success:false,
        message:"Event not found",
        error:{
          field:"Event",
          message:"event not found"
        }
    })   
    }
 
    sendResponse(res,{
        statusCode:200,
        success:true,
        message:"Event retrieved successfully",
        data:result,
    })
   }
   catch(error:any){
    sendResponse(res,{
        statusCode:500,
        success:false,
        message:"Internal sever error",
        error:error
    })
   }  
}


const updateEvent=async(req:Request,res:Response)=>{
    
   try{
    const {id}=req.params
        if(!req.body){
   sendResponse(res,{
    statusCode:400,
    success:false,
    message:"Update data is required",
    error:{
    field:"event",
    error:"Request body cannot be empty"
}
})}

const result=await eventService.updateEventFromDB(req.body,id as string)
  
    if(!result){
sendResponse(res,{
statusCode:404,
success:false,
message:"event not found",
error:{
    field:"event",
    error:"No event found with the provided ID"
}
})}
    if(result.seat===false){
sendResponse(res,{
statusCode:400,
success:false,
message:"Invalid seat capacity",
error:{
    field:"total_seats",
    error:"Total seats cannot be less than tickets already sold"
}
})}

    sendResponse(res,{
        statusCode:200,
        success:true,
        message:"Event updated successfully",
        data:result
    })
    
   }  catch(error:any){
    sendResponse(res,{
        statusCode:500,
        success:false,
        message:"Internal sever error",
        error:error
    })
   } 
}

const deleteEvent=async(req:Request,res:Response)=>{
    try{
       const {id}=req.params;
    const result=await eventService.deleteEventFromDB(id as string,req.user!)
       if(result.status==="bad request"){
sendResponse(res,{
statusCode:400,
success:true,
message:"Bad Request",
error:{
    field:"event",
    error:"event can't delete that already booked"
}
})}

    sendResponse(res,{
        statusCode:200,
        success:true,
        message:"Event delete successfully",
        data:null,
    })  
    }
      catch(error:any){
            console.log(error)
        sendResponse(res,{
       statusCode:500,
       success:false,
       message:"Internal server error"
       
        })
    }
}

export const eventController={
    createEvent,
    getallEvents,
    getSingleEventById,
    updateEvent,
    deleteEvent,
}