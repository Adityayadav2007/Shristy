import mongoose from "mongoose";

const stationSchema = new mongoose.Schema({
  _id: { type: String },
  name: { type: String, required: true, trim: true },
  block: { type: String, required: true, trim: true },
  floor: { type: String, default: "Not specified" },
  area: { type: String, default: "" },
  description: { type: String, default: "" },
  status: { type: String, enum: ["To be verified", "Reported working", "Reported unavailable"], default: "To be verified" },
  isDemo: { type: Boolean, default: true },
  mapPosition: {
    x: { type: Number, min: 0, max: 100 },
    y: { type: Number, min: 0, max: 100 }
  }
}, { timestamps: true });

export default mongoose.model("Station", stationSchema);