import jwt from "jsonwebtoken";
import foodPartnerModel from "../models/foodpartner.model.js";
import userModel from "../models/user.model.js";

async function authfoodPartnerMiddleware(req, res, next) {
    const token = req.cookies.token;
    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    try {
        const verifyToken = jwt.verify(token, process.env.JWT_SECRET);
        const foodPartner = await foodPartnerModel.findById(verifyToken.id);
        if (!foodPartner) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        req.foodPartner = foodPartner;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Unauthorized" });
    }
}

async function authuserMiddleware(req, res, next) {
    const token = req.cookies.token;
    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    try {
        const verifyToken = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(verifyToken.id);
        if (!user) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Unauthorized" });
    }
}

export { authfoodPartnerMiddleware, authuserMiddleware };
