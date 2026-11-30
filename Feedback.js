import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema({
  stationId: { type: String, default: "" },
  stationName: { type: String, default: "" },
  category: { type: String, enum: ["Location correction", "Facility unavailable", "Other"], default: "Other" },
  message: { type: String, required: true, maxlength: 600 },
  contact: { type: String, default: "" },
  status: { type: String, default: "Received" }
}, { timestamps: true });

export default mongoose.model("Feedback", feedbackSchema);