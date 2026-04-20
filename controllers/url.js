const shortid = require("shortid");
// 1. Variable name badal kar 'urlModel' kar dein
const urlModel = require("../models/url"); 

async function handlegeneratenewshorturl(req, res) {
    const body = req.body;
    if (!body.url) return res.status(400).json({ error: 'url is required' });

    const shortId = shortid.generate();

    // 2. Yahan bhi 'urlModel' use karein
    await urlModel.create({
        shortId: shortId,
        redirectURL: body.url,
        visitHistory: [],
        createdBy:req.user._id,
    });

   // return res.json({ id: shortId });
   return res.render("home",{
    id:shortId,
   });
}
async function handlegetanalytics(req, res) {
    const shortId = req.params.shortId;
    const result = await urlModel.findOne({ shortId });

    // Agar result nahi mila to yahan se return kar jayein
    if (!result) {
        return res.status(404).json({ 
            error: "No analytics found for this ID",
            message: "Check if the shortId exists in your database" 
        });
    }

    // Agar result mil gaya tab length check karein
    return res.json({ 
        totalclicks: result.visithistory.length, 
        analytics: result.visithistory 
    });
}
module.exports = {
    handlegeneratenewshorturl,handlegetanalytics
}