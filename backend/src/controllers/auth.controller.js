import userModel from "../models/user.model.js";
import foodPartnerModel from "../models/foodpartner.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
async function registerUser(req, res) {
    const { fullname, email, password } = req.body;
    const user = await userModel.findOne({ email });
    if (user) {
        return res.status(400).json({ message: "User already exists" });
    }
    const salt = await bcrypt.genSalt(10);
    const hashpassword = await bcrypt.hash(password, salt);
    const newUser = new userModel({ fullname, email, password: hashpassword });
    await newUser.save();

    const token = jwt.sign({ id: newUser._id, role: "user" }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token, { httpOnly: true, sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 });

    res.status(201).json({
        message: "User registered successfully",
        user: {
            _id: newUser._id,
            fullname: newUser.fullname,
            email: newUser.email
        }
    });
}

async function loginUser(req, res) {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });
    if (!user) {
        return res.status(400).json({ message: "invalid credentials" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(400).json({ message: "invalid credentials" });
    }
    const token = jwt.sign({ id: user._id, role: "user" }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token, { httpOnly: true, sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.status(200).json({
        message: "User logged in successfully",
        user: {
            _id: user._id,
            fullname: user.fullname,
            email: user.email
        }
    });
}

async function logoutUser(req, res) {
    res.clearCookie("token");
    res.status(200).json({ message: "User logged out successfully" });
}

async function registerFoodpartner(req, res) {
    const { name, email, password } = req.body;
    const existingPartner = await foodPartnerModel.findOne({ email });
    if (existingPartner) {
        return res.status(400).json({ message: "Foodpartner already exists" });
    }
    const salt = await bcrypt.genSalt(10);
    const hashpassword = await bcrypt.hash(password, salt);
    const newFoodpartner = new foodPartnerModel({ name, email, password: hashpassword });
    await newFoodpartner.save();

    const token = jwt.sign({ id: newFoodpartner._id, role: "foodpartner" }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token, { httpOnly: true, sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 });

    res.status(201).json({
        message: "Foodpartner registered successfully",
        foodpartner: {
            _id: newFoodpartner._id,
            name: newFoodpartner.name,
            email: newFoodpartner.email
        }
    });
}

async function loginFoodpartner(req, res) {
    const { email, password } = req.body;
    const partner = await foodPartnerModel.findOne({ email });
    if (!partner) {
        return res.status(400).json({ message: "invalid credentials" });
    }
    const isMatch = await bcrypt.compare(password, partner.password);
    if (!isMatch) {
        return res.status(400).json({ message: "invalid credentials" });
    }
    const token = jwt.sign({ id: partner._id, role: "foodpartner" }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token, { httpOnly: true, sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.status(200).json({
        message: "Foodpartner logged in successfully",
        foodpartner: {
            _id: partner._id,
            name: partner.name,
            email: partner.email
        }
    });
}

async function logoutFoodpartner(req, res) {
    res.clearCookie("token");
    res.status(200).json({ message: "Foodpartner logged out successfully" });
}

async function getCurrentSession(req, res) {
    const token = req.cookies.token;
    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.role !== "foodpartner") {
            const user = await userModel.findById(decoded.id).select("_id fullname email");
            if (user) {
                return res.status(200).json({ role: "user", user });
            }
        }
        const partner = await foodPartnerModel.findById(decoded.id).select("_id name email");
        if (partner) {
            return res.status(200).json({ role: "foodpartner", foodpartner: partner });
        }
        return res.status(401).json({ message: "Unauthorized" });
    } catch {
        return res.status(401).json({ message: "Unauthorized" });
    }
}

export { registerUser, loginUser, logoutUser, registerFoodpartner, loginFoodpartner, logoutFoodpartner, getCurrentSession };