import express, { type Express, type Request, type Response } from "express";
import config from "./config";
import { authRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/events/event.route";
import { bookingRoute } from "./modules/bookings/booking.route";
import { errorHandler, notFoundHandler } from "./middleware/globalErrorHandler";

const app: Express = express();

//middleware for parsing json
app.use(express.json());

//routes
app.use(`${config.base_url}/auth`, authRoute);
app.use(`${config.base_url}/events`, eventRoute);
app.use(`${config.base_url}/bookings`, bookingRoute);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the Event Hive server!",
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
