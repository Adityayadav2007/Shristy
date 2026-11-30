import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import Station from "./models/Station.js";
import Feedback from "./models/Feedback.js";
import { demoStations } from "./data/demoStations.js";

const app=express();
const PORT=Number(process.env.PORT)||5000;
const allowedOrigins=(process.env.CLIENT_ORIGIN||"http://localhost:5173").split(",").map(v=>v.trim()).filter(Boolean);
app.use(cors({origin(origin,callback){if(!origin||allowedOrigins.includes("*")||allowedOrigins.includes(origin))return callback(null,true);return callback(new Error("Origin is not allowed by CORS."));}}));
app.use(express.json({limit:"20kb"}));
let databaseConnected=false;

app.get("/api/health",(_req,res)=>res.json({ok:true,database:databaseConnected?"mongodb":"demo",message:"Campus Refill API is running."}));

app.get("/api/stations",async(req,res,next)=>{
  try{
    const q=String(req.query.q||"").trim(),block=String(req.query.block||"").trim();
    if(!databaseConnected){
      let stations=[...demoStations];
      if(block)stations=stations.filter(s=>s.block.toLowerCase()===block.toLowerCase());
      if(q)stations=stations.filter(s=>[s.name,s.block,s.floor,s.area].join(" ").toLowerCase().includes(q.toLowerCase()));
      return res.json({stations,demo:true});
    }
    const filter={};
    if(block)filter.block=new RegExp("^"+escapeRegex(block)+"$","i");
    if(q)filter.$or=["name","block","floor","area"].map(key=>({[key]:new RegExp(escapeRegex(q),"i")}));
    const stations=await Station.find(filter).sort({block:1,name:1}).lean();
    return res.json({stations,demo:false});
  }catch(error){next(error);}
});

app.get("/api/stations/:id",async(req,res,next)=>{
  try{
    const station=databaseConnected?await Station.findById(req.params.id).lean():demoStations.find(s=>s._id===req.params.id);
    if(!station)return res.status(404).json({message:"Refill point not found."});
    return res.json({station,demo:!databaseConnected});
  }catch(error){next(error);}
});

app.post("/api/feedback",async(req,res,next)=>{
  try{
    const {stationId="",stationName="",category,message,contact=""}=req.body||{};
    if(!["Location correction","Facility unavailable","Other"].includes(category))return res.status(400).json({message:"Choose a valid report category."});
    if(typeof message!=="string"||message.trim().length<5||message.trim().length>600)return res.status(400).json({message:"Please enter a message between 5 and 600 characters."});
    if(typeof contact!=="string"||contact.length>160)return res.status(400).json({message:"Contact information is too long."});
    const report={stationId:String(stationId),stationName:String(stationName),category,message:message.trim(),contact:contact.trim()};
    if(databaseConnected)await Feedback.create(report);
    return res.status(201).json({message:databaseConnected?"Thank you. Your report has been saved for review.":"Thank you. Your report was received in demo mode; it will not persist after the server restarts."});
  }catch(error){next(error);}
});

app.use((error,_req,res,_next)=>{console.error(error);res.status(500).json({message:"Something went wrong on the server. Please try again."});});
function escapeRegex(value){return value.replace(/[.*+?^$()|[\]\\]/g,"\\$&");}

async function start(){
  if(process.env.MONGO_URI){
    try{
      await mongoose.connect(process.env.MONGO_URI);
      databaseConnected=true;
      if(await Station.countDocuments()===0)await Station.insertMany(demoStations);
      console.log("Connected to MongoDB.");
    }catch(error){console.error("MongoDB connection failed; starting in demo mode:",error.message);databaseConnected=false;}
  }else console.log("MONGO_URI not set; using illustrative in-memory demo data.");
  app.listen(PORT,"0.0.0.0",()=>console.log("Campus Refill API listening on port "+PORT));
}
start();
