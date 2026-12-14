import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth";

const route=Router();

route.post('/',auth,eventController.createEvent);
route.get('/',eventController.getallEvents);
route.get('/:id',eventController.getSingleEventById)
route.patch('/:id',eventController.updateEvent)
route.delete('/:id',eventController.deleteEvent)
export const eventRoute=route;