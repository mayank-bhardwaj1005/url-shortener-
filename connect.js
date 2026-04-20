const mongoose=require("mongoose");

async function connnecttomongodb(url){
    return mongoose.connect(url);
}
module.exports={
    connnecttomongodb,
}