import mongoose from "mongoose";
const stationSchema = new mongoose.Schema({
  _id:{type:String}, name:{type:String,required:true,trim:true},
  block:{type:String,required:true,trim:true,index:true}, floor:{type:String,default:"To be verified"},
  area:{type:String,default:"To be confirmed on campus"}, description:{type:String,default:""},
  status:{type:String,default:"To be verified"},
  mapPosition:{x:{type:Number,default:50},y:{type:Number,default:50}}
},{timestamps:true,versionKey:false});
export default mongoose.models.Station || mongoose.model("Station",stationSchema);
