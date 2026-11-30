import mongoose from "mongoose";
const feedbackSchema = new mongoose.Schema({
  stationId:{type:String,default:""},stationName:{type:String,default:""},
  category:{type:String,required:true,trim:true},
  message:{type:String,required:true,trim:true,maxlength:600},
  contact:{type:String,default:"",trim:true,maxlength:160}
},{timestamps:true,versionKey:false});
export default mongoose.models.Feedback || mongoose.model("Feedback",feedbackSchema);
