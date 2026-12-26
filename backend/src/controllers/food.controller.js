import crypto from "crypto";
import path from "path";
import foodModel from "../models/food.model.js";
import { uploadFile } from "../services/storage.service.js";

async function addFood(req, res) {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "Video file is required" });
        }

        const { name, description } = req.body;
        if (!name) {
            return res.status(400).json({ success: false, message: "Food name is required" });
        }

        const ext = path.extname(req.file.originalname);
        const fileName = `${crypto.randomUUID()}${ext}`;

        const uploadResult = await uploadFile(req.file.buffer, fileName, req.file.mimetype);

        const food = await foodModel.create({
            name,
            description,
            video: uploadResult.url,
            foodpartner: req.foodPartner._id,
        });

        res.status(201).json({ success: true, message: "Food created successfully", food });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

async function listFood(req, res) {
    try {
        const food = await foodModel.find().sort({ _id: -1 }).populate("foodpartner", "name email");
        res.status(200).json({ success: true, food });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

async function listPartnerFood(req, res) {
    try {
        const food = await foodModel
            .find({ foodpartner: req.foodPartner._id })
            .sort({ _id: -1 })
            .populate("foodpartner", "name email");
        res.status(200).json({ success: true, food });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}

export { addFood, listFood, listPartnerFood };
