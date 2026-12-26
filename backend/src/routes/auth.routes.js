import express from "express";
import { registerUser, loginUser, logoutUser, registerFoodpartner, loginFoodpartner, logoutFoodpartner, getCurrentSession } from "../controllers/auth.controller.js";

const router = express.Router();

router.get("/me", getCurrentSession);

router.post("/user/register", registerUser);
router.post("/user/login", loginUser);
router.post("/user/logout", logoutUser);

router.post("/foodpartner/register", registerFoodpartner);
router.post("/foodpartner/login", loginFoodpartner);
router.post("/foodpartner/logout", logoutFoodpartner);

export default router;