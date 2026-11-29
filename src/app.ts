import express, { type Express, type Request, type Response } from "express";
import config from "./config";
import { userRoute } from "./modules/users/users.route";

const app: Express = express();

//middleware for parsing json
app.use(express.json());

//routes
app.use(`${config.base_url}/auth`, userRoute);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the node express server!",
  });
});

export default app;
