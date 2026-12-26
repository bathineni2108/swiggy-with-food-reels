import userModel from "../models/user.model.js";
import foodpartner from "../models/foodpartner.model.js";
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

    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token);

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
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token);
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
    const foodpartner = await foodpartner.findOne({ email });
    if (foodpartner) {
        return res.status(400).json({ message: "Foodpartner already exists" });
    }
    const salt = await bcrypt.genSalt(10);
    const hashpassword = await bcrypt.hash(password, salt);
    const newFoodpartner = new foodpartner({ name, email, password: hashpassword });
    await newFoodpartner.save();

    const token = jwt.sign({ id: newFoodpartner._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token);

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
    const foodpartner = await foodpartner.findOne({ email });
    if (!foodpartner) {
        return res.status(400).json({ message: "invalid credentials" });
    }
    const isMatch = await bcrypt.compare(password, foodpartner.password);
    if (!isMatch) {
        return res.status(400).json({ message: "invalid credentials" });
    }
    const token = jwt.sign({ id: foodpartner._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token);
    res.status(200).json({
        message: "Foodpartner logged in successfully",
        foodpartner: {
            _id: foodpartner._id,
            name: foodpartner.name,
            email: foodpartner.email
        }
    });
}

async function logoutFoodpartner(req, res) {
    res.clearCookie("token");
    res.status(200).json({ message: "Foodpartner logged out successfully" });
}

export { registerUser, loginUser, logoutUser, registerFoodpartner, loginFoodpartner, logoutFoodpartner };