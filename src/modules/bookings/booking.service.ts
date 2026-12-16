import type { JwtPayload } from "jsonwebtoken";
import { pool } from "../../db";

const bookingTicketIntoDB=async(payload:{
    event_id:string,tickets_booked:string},auth:JwtPayload)=>{
const {event_id,tickets_booked}=payload;
const {id}=auth;

 if (!Number.isSafeInteger(Number(tickets_booked)) || Number(tickets_booked) <= 0) {
        return { status: "invalid_ticket_count" as const };
    }
const event_info=await pool.query(`
    SELECT price,organizer_id,date,available_seats
    FROM events
    WHERE id=$1`,[event_id])
if(event_info.rowCount===0){
return { status: "event not found" as const };
}
if(event_info.rows[0].organizer_id===id){
return {status:"forbidden" as const}
}
if(event_info.rows[0].date < new Date()){
return {status:"event_finished" as const}
}

if(Number(event_info.rows[0].available_seats)< Number(tickets_booked)){
    return {status:"insufficient_seats" as const}
}
await pool.query(`
    UPDATE events
    SET 
    available_seats=available_seats-$1
    WHERE id=$2`,
[tickets_booked,event_id])

const result=await pool.query(
    `INSERT INTO bookings(event_id,attendee_id,tickets_booked,total_price)
     VALUES($1,$2,$3,$4)
     RETURNING *`,
     [event_id,id,tickets_booked,event_info.rows[0].price*Number(tickets_booked),]
)
console.log(result.rows[0]);
return result.rows[0];
}

const getAllBookingsFromDB=async(auth:JwtPayload)=>{
    const {id}=auth
    const user= await pool.query(`
        SELECT * FROM users
        WHERE id=$1`,[id])
        console.log(user.rows[0])
   if(user.rowCount===0){
    return {type:"invalid" as const} 
   }
    const result= await pool.query(`
        SELECT * FROM bookings`)
    const data = await Promise.all(
        result.rows.map(async (booking) => {
            const event_info = await pool.query(
                `SELECT title, date, location
                 FROM events
                 WHERE id = $1`,
                [booking.event_id]
            );

            const { title, date, location } = event_info.rows[0];

            return {
                id: booking.id,
                event: {
                    id: booking.event_id,
                    title,
                    date,
                    location
                },
                tickets_booked: booking.tickets_booked,
                total_price: booking.total_price,
                status: booking.status,
                created_at: booking.created_at
            };
        })
    );

    return {data};
};

const cancelBookingFromDB=async(id:string,auth:JwtPayload)=>{
 
    const booking_info=await pool.query(`
        SELECT * FROM bookings
        WHERE id=$1`,[id])

    if(booking_info.rowCount===0){
        return {status:"not_found"}
    }
    if(booking_info.rows[0].attendee_id!==auth.id){
        return {status:"forbidden"}
    }
    if(booking_info.rows[0].status==="cancelled"){
        return {status:"conflict"}
    }

    const event=await pool.query(`
       SELECT * FROM events
       WHERE id=$1`,[booking_info.rows[0].event_id])
 
    if(event.rows[0].date < new Date()){
        return {status:"date_passed"}
    }

    const result=await pool.query(`
        UPDATE bookings
        SET
        status='cancelled'
        WHERE id=$1 RETURNING *`,[id])

    await pool.query(`
    UPDATE events
    SET 
    available_seats=available_seats+$1
    WHERE id=$2`,
   [result.rows[0].ticket_booked,booking_info.rows[0].event_id])
    
   console.log(result.rows[0])
    return result.rows[0]
}


export const bookingService = {
    bookingTicketIntoDB,
    getAllBookingsFromDB,
    cancelBookingFromDB,
};
