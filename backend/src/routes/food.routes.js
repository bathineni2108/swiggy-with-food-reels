import express from "express";
import multer from "multer";
import { addFood, listFood, listPartnerFood } from "../controllers/food.controller.js";
import { authfoodPartnerMiddleware, authuserMiddleware } from "../middlewares/auth.middleware.js";

const foodRouter = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 50 * 1024 * 1024 },
});

foodRouter.post("/", authfoodPartnerMiddleware, upload.single("video"), addFood);
foodRouter.get("/", authuserMiddleware, listFood);
foodRouter.get("/partner", authfoodPartnerMiddleware, listPartnerFood);

export default foodRouter;
