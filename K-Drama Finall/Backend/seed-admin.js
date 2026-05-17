// Script untuk membuat akun admin
// Jalankan sekali: node seed-admin.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

async function seedAdmin() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ MongoDB connected");

        const email = "calista@gmail.com";
        const password = "280828";
        const name = "Calista";

        // Cek apakah sudah ada
        const existing = await User.findOne({ email });
        if (existing) {
            if (existing.role === "admin") {
                console.log("⚠️  Admin dengan email ini sudah ada.");
            } else {
                // Update role jadi admin
                existing.role = "admin";
                await existing.save();
                console.log("✅ User diupgrade menjadi admin.");
            }
            await mongoose.disconnect();
            return;
        }

        const passwordHash = await bcrypt.hash(password, 10);
        await User.create({
            name,
            email,
            passwordHash,
            bio: "",
            role: "admin",
            joinAt: new Date()
        });

        console.log(`✅ Admin berhasil dibuat: ${email}`);
    } catch (err) {
        console.error("❌ Error:", err.message);
    } finally {
        await mongoose.disconnect();
        console.log("🔌 Disconnected");
    }
}

seedAdmin();
