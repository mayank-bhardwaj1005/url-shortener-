

//const sessionidtousermap=new Map();
const jwt=require('jsonwebtoken');
const secret="mayank$123"


function setUser(user){
    // sessionidtousermap.set(id,user);
    // const payload={
    //     ...user,
    // }
return jwt.sign({
    _id:user._id,
    email:user.email,
    role:user.role,
},secret);
}


/**https://jwt.tplant.com.au/ */

// service/auth.js
function getUser(token) {
    if (!token) return null;
    try {
        return jwt.verify(token, secret);
    } catch (error) {
        // This will now catch the "malformed" error and return null 
        // instead of crashing your server!
        console.log("Invalid token detected:", error.message);
        return null;
    }
}
module.exports={
    setUser,
    getUser,
}
/*
Aapka confusion bilkul valid hai. Ye contradiction lag sakta hai ki ek taraf hum keh rahe hain "Server has no memory" aur dusri taraf keh rahe hain "Database check hota hai".

Isse samajhne ke liye humein **"Short-term Memory" (Session)** aur **"Permanent Record" (Database)** ke beech ka farq samajhna hoga.

Yahan aapka translation aur poora mechanism detail mein hai:

### 1. Hinglish Translation

"Jab main kehta hoon ki 'Server ke paas memory nahi hai', toh iska matlab hai ki server ko ye **yaad nahi rehta** ki aapne abhi login kiya tha ya 2 din pehle (Server RAM mein koi list nahi rakhta). Wo har nayi request ko aise dekhta hai jaise pehli baar mili ho."

"Lekin... **Database** server ki memory nahi, balki uska **Record Register** hai. Jab server `findById` run karta hai, wo ye check nahi kar raha ki 'Kya ye user logged-in hai?'. Wo bas ye check kar raha hai ki 'Kya ye insaan abhi bhi hamari company (database) mein exist karta hai ya delete ho gaya?'"

---

### 2. Mechanism: Difference Samjhein

Isse ek **Office Guard** aur **ID Card** ki example se samjhein:

#### Scenario A: Session Based (Old Way) - "The Memory"

1. Aap gate par aate hain.
2. Guard ka register (Server RAM) check karta hai: "Kya Mayank ka naam 'Inside' list mein hai?"
3. Agar hai, toh jaane do.
4. **Problem:** Agar Guard ki shift change ho gayi (Server Restart), toh naye guard ko nahi pata aap kaun hain.

#### Scenario B: Token Based (JWT) - "The Stateless Way"

1. Aap gate par aate hain aur apna **ID Card (Token)** dikhate hain.
2. Guard (Server) bas Card par lagi **Stamp (Signature)** dekhta hai.
* Guard ko aapka chehra yaad rakhne ki zaroorat nahi hai.
* Guard ko kisi list mein check karne ki zaroorat nahi hai ki aap andar hain ya bahar.
* Bas **Stamp Sahi = Entry Granted**. Isse kehte hain **"No Memory" (Stateless)**.



#### Toh `findById` kyun? (The Database Check)

Maan lijiye aapka ID Card (Token) valid hai aur Stamp bhi sahi hai. **Lekin**, kal raat Boss ne aapko naukri se nikaal diya aur Database se aapka naam hata diya.

* **Step 1 (Token Check):** Guard ne Stamp dekhi -> **Valid**.
* **Step 2 (Safety Check - `findById`):** Guard ne Entry dene se pehle Computer (Database) mein check kiya -> "Arre, iska card toh asli hai, par ye banda ab Employee nahi raha (User not found)."
* **Result:** Entry Denied.

---

### 3. Summary

* **Token ka kaam:** Ye proof dena ki "Main wahi hoon jo main keh raha hoon" (Authentication). Ye bina Database ke bhi ho sakta hai.
* **Database (`findById`) ka kaam:** Ye ensure karna ki "User ka latest data kya hai" (Authorization/Data).

Aapka code `findById` isliye run karta hai taaki hamein `req.user` mein user ka **Latest Name aur Email** mil sake jo hum Home page par dikhayenge. Token mein shayad purana data ho, par Database mein hamesha fresh data hota hai.
Aapka theory bilkul sahi hai: "Copy-Paste Vulnerability" kaam karni chahiye. Agar ye aapke system par "not works here" ho raha hai, toh iska matlab **logic galat nahi hai, implementation mein ek choti si technical galti ho rahi hai.**

Aapke screenshots (`image_12ec03.png` aur `image_1260fa.png`) dekh kar mujhe **3 exact reasons** mile hain ki ye kyun fail ho raha hai. Isse fix karte hain:

### 1. The "Wrong Page" Trap (Sabse Common Galti)

Aapne cookie set kar di, aur phir aapne wahi page **Refresh** kar diya.

* **Problem:** Aap abhi `localhost:8001/login` page par khade hain.
* **Reason:** Zyadatar codes mein, `/login` route par koi check nahi hota ki "User pehle se logged in hai ya nahi". Wo bas login form dikha deta hai. Toh bhale hi aap logged in ho gaye hain, aapko Login form hi dikh raha hai.
* **The Fix:** Refresh mat dabaiye. Browser ke URL bar mein jaiye, aur `localhost:8001/` (Home Page) likh kar **Enter** mariye.
* Agar aap Home page par pahunch gaye, toh aapka "Copy-Paste" hack kaam kar gaya!



---

### 2. The "Invisible Space" (Whitespace Error)

Aapke `jwt.io` wale screenshot mein dekhein. Jab hum kisi website se text copy karte hain, toh aksar end mein ek **invisible space** copy ho jata hai.

* **Evidence:** Aapke cookie screenshot mein Value field `eyJ...` se shuru ho rahi hai.
* **Experiment:** Cookie value par double click karein. Agar cursor text ke baad thoda aage blink kar raha hai, toh wahan space hai.
* **Fix:** Us space ko delete karein. Ek bhi extra space signature ko "Invalid" bana deta hai aur server use reject kar deta hai.

---

### 3. The "Ghost User" (Database Mismatch)

Ye point bahut zaruri hai.

* **Scenario:** Aapne `jwt.io` par jo token decode kiya hai, usme user `_id` hai: `697c0f3922dff35279575a88`.
* **Problem:** Agar aapne pichle 1 ghante mein apna database delete kiya tha ya server restart hone par Data wipe ho gaya tha, toh ye `_id` ab database mein exist nahi karti hogi.
* **Result:**
1. `jwt.verify` pass ho jayega (Signature sahi hai).
2. Lekin jab code Database mein `findById(payload._id)` run karega, use `null` milega.
3. Code `null` dekh kar sochega "User nahi mila" aur aapko wapas Login page par phek dega.



---

### Summary: Aapko Abhi Kya Karna Hai?

1. **Step 1:** Browser ke **Application Tab** mein `uid` cookie ko delete karein.
2. **Step 2:** Normal tarike se Login form bharein aur Login karein.
3. **Step 3:** Jab aap Home page par hon, tab `uid` cookie ki value copy karein.
4. **Step 4:** Logout karein (ya cookie delete kar dein).
5. **Step 5 (The Hack):** Ab wapas `uid` cookie manually create karein aur wo value paste karein.
6. **Step 6 (Crucial):** Page refresh mat karein. **URL bar mein `http://localhost:8001/` type karke Enter karein.**

Agar ab aap Home page par pahunch gaye bina password dale, toh **Mubarak ho! Aapne successfully system hack kar liya hai.**
Great! Since it worked, you have just practically demonstrated the core concept of Stateless Authentication.

What you just proved:
The Server has no memory: The server didn't remember "User A logged in 5 minutes ago." It just looked at the token you pasted, saw the signature was valid, and let you in.

The Token is the Key: Whoever holds the token holds the identity. This is why keeping tokens safe (using HttpOnly cookies) is so critical.
 */
/*Aapka confusion bilkul valid hai. Ye contradiction lag sakta hai ki ek taraf hum keh rahe hain "Server has no memory" aur dusri taraf keh rahe hain "Database check hota hai".

Isse samajhne ke liye humein "Short-term Memory" (Session) aur "Permanent Record" (Database) ke beech ka farq samajhna hoga.

Yahan aapka translation aur poora mechanism detail mein hai:

1. Hinglish Translation
"Jab main kehta hoon ki 'Server ke paas memory nahi hai', toh iska matlab hai ki server ko ye yaad nahi rehta ki aapne abhi login kiya tha ya 2 din pehle (Server RAM mein koi list nahi rakhta). Wo har nayi request ko aise dekhta hai jaise pehli baar mili ho."

"Lekin... Database server ki memory nahi, balki uska Record Register hai. Jab server findById run karta hai, wo ye check nahi kar raha ki 'Kya ye user logged-in hai?'. Wo bas ye check kar raha hai ki 'Kya ye insaan abhi bhi hamari company (database) mein exist karta hai ya delete ho gaya?'"

2. Mechanism: Difference Samjhein
Isse ek Office Guard aur ID Card ki example se samjhein:

Scenario A: Session Based (Old Way) - "The Memory"
Aap gate par aate hain.

Guard ka register (Server RAM) check karta hai: "Kya Mayank ka naam 'Inside' list mein hai?"

Agar hai, toh jaane do.

Problem: Agar Guard ki shift change ho gayi (Server Restart), toh naye guard ko nahi pata aap kaun hain.

Scenario B: Token Based (JWT) - "The Stateless Way"
Aap gate par aate hain aur apna ID Card (Token) dikhate hain.

Guard (Server) bas Card par lagi Stamp (Signature) dekhta hai.

Guard ko aapka chehra yaad rakhne ki zaroorat nahi hai.

Guard ko kisi list mein check karne ki zaroorat nahi hai ki aap andar hain ya bahar.

Bas Stamp Sahi = Entry Granted. Isse kehte hain "No Memory" (Stateless).

Toh findById kyun? (The Database Check)
Maan lijiye aapka ID Card (Token) valid hai aur Stamp bhi sahi hai. Lekin, kal raat Boss ne aapko naukri se nikaal diya aur Database se aapka naam hata diya.

Step 1 (Token Check): Guard ne Stamp dekhi -> Valid.

Step 2 (Safety Check - findById): Guard ne Entry dene se pehle Computer (Database) mein check kiya -> "Arre, iska card toh asli hai, par ye banda ab Employee nahi raha (User not found)."

Result: Entry Denied.

3. Summary
Token ka kaam: Ye proof dena ki "Main wahi hoon jo main keh raha hoon" (Authentication). Ye bina Database ke bhi ho sakta hai.

Database (findById) ka kaam: Ye ensure karna ki "User ka latest data kya hai" (Authorization/Data).

Aapka code findById isliye run karta hai taaki hamein req.user mein user ka Latest Name aur Email mil sake jo hum Home page par dikhayenge. Token mein shayad purana data ho, par Database mein hamesha fresh data hota hai. */
/*Sources ke mutabik, **Cookies** ek browser-based storage mechanism hai jiska istemal server-side data (jaise tokens ya session IDs) ko user ke computer par save karne ke liye kiya jata hai. Niche iske properties aur mechanism ko detail mein samjhaya gaya hai:

### 1. Cookie Mechanism (Kaise Kaam Karta Hai)
*   **Token Storage:** Jab user login karta hai, toh server ek JWT token generate karta hai aur use `res.cookie("token", token)` command ke zariye user ke browser mein bhej deta hai.
*   **Automatic Transmission:** Ek baar cookie set hone ke baad, jab bhi user koi naya page refresh karta hai ya request bhejta hai, browser us cookie (token) ko automatically server ke paas bhej deta hai.
*   **Verification:** Server us cookie se token nikal kar `jwt.verify` karta hai. Agar signature sahi milta hai, toh user ko access mil jata hai.
*   **Statelessness:** Cookies ka sabse bada fayda ye hai ki server ko apne paas koi state (record) rakhne ki zarurat nahi padti; saari information cookie ke andar maujood token mein hi hoti hai.

### 2. Cookie ki Properties aur Characteristics
Sources mein cookies aur unke andar rakhe jane wale tokens ki kuch khas properties ka zikr kiya gaya hai:

*   **Name and Value:** Cookie ka ek naam hota hai (jaise source mein `"token"` rakha gaya hai) aur uski ek value hoti hai jo ki encrypted JWT string hoti hai.
*   **Visibility in Browser:** Aap browser ke **Inspector Element -> Application Tab -> Cookies** mein ja kar dekh sakte hain ki kaunsi cookies store hain. 
*   **Tampering Protection:** Halaki koi bhi cookie ki value (token) ko dekh sakta hai aur use `jwt.io` par decode kar sakta hai, lekin wo use **change nahi kar sakta**. Agar koi value badalne ki koshish karega, toh server ka signature match nahi karega aur access block ho jayega.
*   **Expiry:** Cookies aur tokens hamesha ke liye nahi hote, inki ek **expiry** hoti hai. 
    *   **Banking sites** security ke liye bahut chote samay ki expiry (short sessions) rakhti hain.
    *   **Social Media sites** lambe samay ke sessions (long-lived tokens) ke liye cookies ka use karti hain.
*   **Portability (Security Risk):** Cookies ko ek browser se copy karke dusre browser mein manually paste kiya ja sakta hai. Agar koi hacker aapki cookie/token chura le, toh wo aapke account mein login kar payega, isliye inhe kabhi publicly share nahi karna chahiye.

### 3. Stateful vs Stateless Cookies
*   **Stateful (Session ID):** Ismein cookie mein sirf ek random ID hoti hai, aur asli data server ki memory mein hota hai. Agar server restart ho jaye, toh session khatam ho jata hai.
*   **Stateless (JWT Token):** Ismein cookie ke andar hi pura data (Payload) hota hai. Server restart hone par bhi user logged-in rehta hai kyunki state browser ki cookie mein safe hoti hai.

**Summary:** Cookies ka main kaam browser mein **"Identity Ticket"** ko store karna hai taaki server ko baar-baar user se password na poochna pade. */