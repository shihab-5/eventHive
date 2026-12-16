import type { Request, Response } from "express";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/sendResponse";

const bookingTicket=async(req:Request,res:Response)=>{
    try{
        console.log(req.body)

        const result=await bookingService.bookingTicketIntoDB(req.body,req.user!)
 
        if (result.status==="event not found") {
    return sendResponse(res,{
    statusCode:404,
    success:false,
    message: "Event not found", 
    error:
    {
      field: "event_id",
      message: "No event found with the provided ID"
    }
        });
}
       else if (result.status==="forbidden") {
     return sendResponse(res,{
    statusCode:403,
    success:false,
    message: "Forbidden", 
    error:
    {
      field: "Bookings",
      message: "organizers cannot book their own events"
    }
        });
}
        else if (result.status==="event_finished") {
  return sendResponse(res,{
    statusCode:400,
    success:false,
    message: "Bad request", 
    error:
    {
      field: "Bookings",
      message: "Event date has passed"
    }
        });
}
       else if (result.status==="insufficient_seats") {
  return sendResponse(res,{
    statusCode:400,
    success:false,
    message: "Bad request", 
    error:
   [{
      field: "Bookings",
      message: "Insufficient seats"
    }]
        });
}
console.log("booking data",result)
        sendResponse(res,{
        statusCode:201,
        success:true,
        message:"Tickets booked successfully",
        data:result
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

const allBookings=async(req:Request,res:Response)=>{

    try{
    const result=await bookingService.getAllBookingsFromDB(req.user!)
    if(result.type==="invalid"){
     return sendResponse(res,{
    statusCode:401,
    success:false,
    message: "Missing", 
    error:
   [{
      field: "Bookings",
      message: "Auth Invalid or missing"
    }]
        });
        }
        sendResponse(res,{
        statusCode:200,
        success:true,
        message:"Bookings retrieved successfully",
        data:result.data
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

const cancelBooking=async(req:Request,res:Response)=>{
try{ 
    const {id}=req.params
    const result=await bookingService.cancelBookingFromDB(id as string,req.user!)
    if(result.status==="not_found"){
      return sendResponse(res,{
    statusCode:404,
    success:false,
    message: "Not Found", 
    error:
   [{
      field: "Bookings",
      message: "No booking exist for the given id"
    }]
        });
    }
    else if(result.status==="forbidden"){
      return sendResponse(res,{
    statusCode:403,
    success:false,
    message: "Forbidden", 
    error:
   [{
      field: "Bookings",
message: "You are not authorized to access this booking."
    }]
        });
    }
    else if(result.status==="conflict"){
      return sendResponse(res,{
    statusCode:409,
    success:false,
    message: "Conflict", 
    error:
   [{
      field: "Bookings",
message: "You have already cancelled the booking."
    }]
        });
    }
    else if(result.status==="date_passed"){
      return sendResponse(res,{
    statusCode:400,
    success:false,
    message: "Bad Request", 
    error:
   [{
      field: "Bookings",
message: "You can't cancelled the booking which already passed"
    }]
        });
    }
    
    sendResponse(res,{
        statusCode:200,
        success:true,
        message:"Booking cancelled successfully",
        data:result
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
export const bookingController={
    bookingTicket,
    allBookings,
    cancelBooking
}