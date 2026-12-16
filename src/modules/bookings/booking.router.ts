import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth";

const route=Router()
route.post('/',auth("attendee","organizer"),bookingController.bookingTicket)
route.get('/',auth("attendee","organizer"),bookingController.allBookings)
route.patch('/:id/cancel',auth("attendee","organizer"),bookingController.cancelBooking)


export const bookingRoute=route

