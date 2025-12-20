import mongoose from "mongoose"

export function connectDb(){
    mongoose.connect(`${process.env.DB_URL}`).then(()=>{
        console.log("database connected......");
    }).catch((err)=>{
        console.log("database error......",err);
    })

}
