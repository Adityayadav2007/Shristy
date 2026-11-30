import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Station from "./models/Station.js";
import Feedback from "./models/Feedback.js";
import { demoStations } from "./data/demoStations.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    // Allow server-to-server and local health checks without an Origin header.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin not allowed by CORS."));
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));
app.use(express.json());

let mongoConnected = false;
let memoryStations = [...demoStations];
let memoryFeedback = [];

async function connectDatabase() {
  if (!process.env.MONGO_URI) {
    console.log("MONGO_URI not set: running with in-memory demo data.");
    return;
  }
  try {
    await mongoose.connect(process.env.MONGO_URI);
    mongoConnected = true;
    const count = await Station.countDocuments();
    if (!count) await Station.insertMany(demoStations);
    console.log("MongoDB connected.");
  } catch (error) {
    console.error("MongoDB connection failed; using in-memory demo data:", error.message);
  }
}

const getStations = async () => mongoConnected ? Station.find().sort({ block: 1, name: 1 }) : memoryStations;
const findStation = async (id) => mongoConnected ? Station.findById(id) : memoryStations.find(s => s._id === id);

app.get("/api/health", (_req, res) => res.json({ ok: true, database: mongoConnected ? "mongodb" : "demo-memory" }));
app.get("/api/stations", async (req, res) => {
  try {
    let stations = await getStations();
    const q = (req.query.q || "").toLowerCase().trim();
    const block = (req.query.block || "").toLowerCase().trim();
    if (q) stations = stations.filter(s => [s.name, s.block, s.floor, s.area].some(v => String(v || "").toLowerCase().includes(q)));
    if (block && block !== "all") stations = stations.filter(s => s.block.toLowerCase() === block);
    res.json({ stations, demo: !mongoConnected });
  } catch (error) { res.status(500).json({ message: "Unable to load stations." }); }
});
app.get("/api/stations/:id", async (req, res) => {
  try {
    const station = await findStation(req.params.id);
    if (!station) return res.status(404).json({ message: "Station not found." });
    res.json(station);
  } catch {
    res.status(500).json({ message: "Unable to load this station." });
  }
});
app.post("/api/feedback", async (req, res) => {
  const { stationId = "", stationName = "", category = "Other", message, contact = "" } = req.body || {};
  const allowedCategories = ["Location correction", "Facility unavailable", "Other"];
  if (!message || !String(message).trim()) return res.status(400).json({ message: "Please enter a message." });
  if (String(message).trim().length > 600) return res.status(400).json({ message: "Message must be 600 characters or fewer." });
  if (!allowedCategories.includes(category)) return res.status(400).json({ message: "Choose a valid report category." });
  if (String(contact).length > 120) return res.status(400).json({ message: "Contact information is too long." });
  try {
    const payload = { stationId: String(stationId).slice(0, 80), stationName: String(stationName).slice(0, 120), category, message: String(message).trim(), contact: String(contact).trim() };
    const saved = mongoConnected ? await Feedback.create(payload) : { _id: `feedback-${Date.now()}`, ...payload, status: "Received", createdAt: new Date() };
    if (!mongoConnected) memoryFeedback.push(saved);
    res.status(201).json({ message: "Feedback received. The team can review it for verification.", feedback: saved });
  } catch (error) { res.status(500).json({ message: "Could not submit feedback." }); }
});
app.use(express.static("dist"));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  res.sendFile(process.cwd() + "/dist/index.html", err => err && res.status(404).send("Build the client first."));
});
app.listen(PORT, "0.0.0.0", () => console.log(`Campus Refill server listening on port ${PORT}`));
connectDatabase();