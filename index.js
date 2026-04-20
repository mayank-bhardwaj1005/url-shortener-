const express = require("express");
const { connnecttomongodb } = require("./connect");
const URL = require("./models/url");
const path = require("path");
const app = express();
const PORT = 8001;
const cookieParser=require('cookie-parser')

const {checkForAuthentication,restrictTo}=require('./middlewares/auth.js')

const urlRoute = require("./routes/url");
const staticRoute = require("./routes/staticRouter.js");
const userRoute=require('./routes/user')



connnecttomongodb(`mongodb://127.0.0.1:27017/short-url`).then(() =>
  console.log("Mongodb connected"),
);

app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(checkForAuthentication);

app.use("/url",restrictTo(["NORMAL"]), urlRoute);
app.use("/user",userRoute);
app.use("/",staticRoute);


app.get("/test", async (req, res) => {
  const allurls = await URL.find({});
  // return res.end(
  //     `
  //     <html>
  //     <body>
  //     <ol>
  //        ${allurls.map(url=>`<li>${url.shortId}--${url.redirectURL}--${url.visithistory.length}--</li>`).join(' ')}
  //     </ol>
  //     </body>
  //     </html>
  //     `
  // )
  return res.render("home", {
    urls: allurls,
  });
  // return res.end("<h1>hey from server</h1>");
});
app.get("/url/:shortId", async (req, res) => {
  const shortId = req.params.shortId;
  const entry = await URL.findOneAndUpdate(
    {
      shortId,
    },
    {
      $push: {
        visithistory: { timestamp: Date.now() },
      },
    },
  );
  res.redirect(entry.redirectURL);
});

app.listen(PORT, () => {
  console.log(`server started at ${PORT}`);
});
