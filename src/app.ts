import express, { type Express, type Request, type Response } from "express";
import config from "./config";
import { authRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/events/event.route";

const app: Express = express();

//middleware for parsing json
app.use(express.json());

//routes
app.use(`${config.base_url}/auth`, authRoute);
app.use(`${config.base_url}/events`, eventRoute);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the Event Hive server!",
  });
});

export default app;
