import { Router } from "express";
import { userController } from "./users.controller";

const router = Router();

router.post("/signup", userController.signUp);

export const userRoute = router;
