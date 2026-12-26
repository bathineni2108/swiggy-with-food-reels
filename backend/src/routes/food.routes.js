import express from "express";
import multer from "multer";
import { addFood, listFood } from "../controllers/food.controller.js";
import { authfoodPartnerMiddleware, authuserMiddleware } from "../middlewares/auth.middleware.js";

const foodRouter = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
});

foodRouter.post("/", authfoodPartnerMiddleware, upload.single("video"), addFood);
foodRouter.get('/',authuserMiddleware,listFood)

export default foodRouter;
