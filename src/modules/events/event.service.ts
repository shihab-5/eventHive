import type { JwtPayload } from "jsonwebtoken";
import { pool } from "../../db";
import type { TEvent } from "./event.interface";
import auth from '../../middleware/auth';

 const createEventIntoDB=async(payload:TEvent,auth:JwtPayload)=>{
 const {title,description,category,date,location,total_seats,price}=payload

 const {id}=auth

 const result= await pool.query(
    `INSERT INTO events(title,description,category,date,location,total_seats,available_seats,price,organizer_id)
    VALUES ($1,$2,$3,$4,$5,$6,$6,$7,$8)
    RETURNING*`,
    [title,description,category,date,location,total_seats,price,id]
 )  
 return result.rows[0];



}

const getallEventsFromDB=async()=>{

   const result=await pool.query(
      `SELECT * FROM events`
   )
 console.log(result)
 return result.rows;
}

const getSingleEventsFromDb=async(id:string)=>{

   const result= await pool.query(`
      SELECT * FROM events
      WHERE id=$1`,[id])
      
   if(result.rowCount===0){
      return result.rows[0]
   }
   
   const {organizer_id}=result.rows[0]
   const organizer=await pool.query(`
      SELECT * FROM users
      WHERE id=$1`,
   [organizer_id])
   console.log(organizer.rows[0])
   
   const eventData={
      id:result.rows[0].id,
      title:result.rows[0].title,
      description:result.rows[0].description,
      category:result.rows[0].category,
      date:result.rows[0].date,
      location:result.rows[0].location,
      total_seats:result.rows[0]. total_seats,
      available_seats:result.rows[0].available_seats,
      price:result.rows[0].price,
      organizer_id:result.rows[0].organizer_id,
      organizer:{
         id:organizer.rows[0].id,
         name:organizer.rows[0].name,
         email:organizer.rows[0].email,
      },
      Created_at:result.rows[0].created_at,
      updated_at:result.rows[0].updated_at,
 } 
 console.log(eventData)
 return eventData;
//    const eventData= await pool.query(`
//       SELECT * 
//       FROM events e
//       JOIN users u
//       ON e.organizer_id=u.id
//       WHERE e.id=$1`,
//    [id])
//   console.log(eventData)
//   delete eventData.rows[0].password
  
}

const updateEventFromDB=async(payload:any,id:string)=>{
   
   const event_info= await pool.query(`
      SELECT * FROM events
      WHERE id=$1`,[id])
      
   if(event_info.rowCount===0){
      return event_info.rows[0]
   }
   

   const {title, description, category, date, location, total_seats, price}=payload
      const old_seats=await pool.query(`
      SELECT total_seats,available_seats
      FROM events
      WHERE id=$1`,[id])

   if(total_seats<(old_seats.rows[0].total_seats-old_seats.rows[0].available_seats))
   {
    const require_seat={
         seat:false
    }  
    return  require_seat;
   }
   const result=await pool.query(`
      UPDATE events
      SET
      title= COALESCE($1,title),
      description= COALESCE($2 ,description),
      category= COALESCE($3 ,category),
      date= COALESCE($4 ,date),
      location= COALESCE($5 ,location),
      total_seats= COALESCE($6 ,total_seats),
      available_seats = COALESCE($6, total_seats) - (total_seats - available_seats),
      price= COALESCE($7 ,price),
      updated_at=NOW()
      WHERE id=$8 RETURNING *`
      ,[title??null, description??null, category??null, date??null, location??null, total_seats??null, price??null,id])


      return result.rows[0]
}

const deleteEventFromDB=async(id:string,auth:JwtPayload)=>{
   const event_info=await pool.query(
      `SELECT total_seats,available_seats,organizer_id
       FROM events
       WHERE id=$1`,[id]
   )
   const { total_seats, available_seats } = event_info.rows[0];
   if(total_seats!==available_seats){
      return {status:"bad request"}
   }
   const result=await pool.query(`
    DELETE FROM events
    WHERE id=$1`,[id])

    return {data:result.rows[0]};
}

 export const eventService={
    createEventIntoDB,
    getallEventsFromDB,
    getSingleEventsFromDb,
    updateEventFromDB,
    deleteEventFromDB
 }