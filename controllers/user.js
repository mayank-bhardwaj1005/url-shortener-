const User=require('../models/user');
const {v4:uuidv4}=require('uuid');
const {setUser}=require("../service/auth")

async function handleUserSignup(req, res) {
    const { name, email, password } = req.body;
    
    // 1. Store the created user in a variable
    const user = await User.create({
        name,
        email,
        password,
    });

    // 2. Create the session (Same logic as Login)
    const sessionid = uuidv4();
    setUser(sessionid, user);
    res.cookie("uid", sessionid); 

    return res.redirect("/");
}



async function handleUserLogin(req,res){
const {email,password}=req.body;
const user=await User.findOne({email,password});
console.log('user',user);
if(!user)return res.render("login",{
    error:"invalid username or password",
})
// const sessionid=uuidv4();
// const token=setUser(user);

// // res.cookie("uid",token);


// return res.json({token});
const token=setUser(user);
res.cookie("token",token);
return res.redirect("/");

}
module.exports={
    handleUserSignup,
    handleUserLogin,
}/*

In your code, the reason the cookie logic works for both **Signup** and **Login** is that both processes share the same end goal: **Establishing a Session.**

Whether a user is new (Signup) or returning (Login), your server needs to perform the same three steps to "remember" them:

1. **Generate a unique ID** (`sessionid`).
2. **Map that ID to the User** in your server-side memory (`setUser`).
3. **Give that ID to the Browser** to store as a cookie (`res.cookie`).

---

### Why it works for both

| Process | Step 1: Verification | Step 2: Session Creation |
| --- | --- | --- |
| **Signup** | `User.create` (Adds user to DB) | **Generate UUID + Set Cookie** |
| **Login** | `User.findOne` (Finds user in DB) | **Generate UUID + Set Cookie** |

Once the `res.cookie("uid", sessionid)` is sent, the browser doesn't care if the user just signed up or just logged in; it simply knows that for every future request, it must send that `uid` back to the server.

### Potential Issue: The `user` variable in Signup

In the code you provided earlier for `handleUserSignup`, you were missing the assignment of the created user to a variable. To make the cookie logic work in Signup, you must ensure the `user` object is defined:

**Corrected Signup Logic:**

```javascript
async function handleUserSignup(req, res) {
    const { name, email, password } = req.body;
    
    // You MUST assign the result to 'user' so setUser can use it
    const user = await User.create({
        name,
        email,
        password,
    });

    const sessionid = uuidv4();
    setUser(sessionid, user); // Now 'user' is the object you just created
    res.cookie("uid", sessionid);
    
    return res.redirect("/");
}

```

---

### Troubleshooting: Still no cookies?

If you are running the code and the "Application" tab in Chrome is still empty, verify these two "silent" killers:

1. **Is `cookie-parser` installed?**
Run `npm i cookie-parser` and add `app.use(require('cookie-parser')())` to your `index.js`.
2. **Is the code actually reaching the redirect?**
If `User.create` fails (e.g., duplicate email error), the function stops and never reaches the `res.cookie` line.

**Would you like me to show you how to write the "Middleware" that reads this cookie so you can restrict access to the Home page?***/