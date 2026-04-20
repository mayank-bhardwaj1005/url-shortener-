const { get } = require("../routes/url");
const {getUser}=require("../service/auth")

function checkForAuthentication(req,res,next){
//     const authorizationHeaderValue=req.headers["authorization"];
//     req.user=null;
//     if(!authorizationHeaderValue||!authorizationHeaderValue.startsWith('Bearer')){
//         return next();
//   }
// const token=authorizationHeaderValue.split("Beare")[1];
// const user=getUser(token);
// req.user=user;
// return next();
 const tokencookie=req.cookies?.token;
 req.user=null;
 if(!tokencookie)return next();
 const token=tokencookie;
 const user=getUser(token);
 req.user=user;
 return next();


}

//admin role,normal role
function restrictTo(roles){
    return function(req,res,next){
        if(!req.user)return res.redirect("./login"); 
         if(!roles.includes(req.user.role))return res.end("UnAuthorized");
         return next();
    }
}
module.exports={
    checkForAuthentication,
    restrictTo,
}