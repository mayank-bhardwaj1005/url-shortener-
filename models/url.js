const mongoose=require('mongoose');

const urlSchema=new mongoose.Schema({
    shortId:{
        type:String,
        required:true,
        unique:true,
    },
    redirectURL:{
        type:String,
        required:true,
    },
    visithistory:[{timestamp :{type:Number}}],
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
    }
},
{timestamps:true});

const URL=mongoose.model('url',urlSchema);

module.exports=URL;
/*Aapne jo code likha hai const URL = mongoose.model('url', urlSchema);, usme URL sirf ek table nahi hai, balki woh Table ka Manager hai.
Schema (The Blueprint): Yeh batata hai ki data kaisa dikhega (Rules).
Collection (The Table): MongoDB ke andar jahan actually data save hoga. Iska naam aapne 'url' rakha hai.
Model (The Manager): URL model woh tool hai jisse aap us table mein data daalte (.create()) ya nikaalte (.find()) ho.*/
