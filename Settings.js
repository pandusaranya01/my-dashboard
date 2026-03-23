"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Settings() {

const router = useRouter();

const [activeSetting,setActiveSetting] = useState("");

/* Dummy user profile */

const user = {
name: "User",
email: "user@email.com",
plan: "Basic"
};

/* Feedback handler */

function submitFeedback(e){

e.preventDefault();

alert("Feedback submitted successfully!");

}

/* Sign out */

function signOut(){

alert("Signed out");

router.push("/login");

}

return(

<div>

<h2 className="text-3xl font-bold mb-6">
Settings
</h2>

{/* Settings Menu */}

<div className="flex gap-6 mb-8">

<button
onClick={()=>setActiveSetting("profile")}
className="bg-blue-600 text-white px-4 py-2 rounded"
>
User Profile
</button>

<button
onClick={()=>setActiveSetting("privacy")}
className="bg-blue-600 text-white px-4 py-2 rounded"
>
Privacy Policy
</button>

<button
onClick={()=>setActiveSetting("feedback")}
className="bg-blue-600 text-white px-4 py-2 rounded"
>
Feedback
</button>

<button
onClick={()=>setActiveSetting("subscription")}
className="bg-blue-600 text-white px-4 py-2 rounded"
>
Subscription
</button>

<button
onClick={signOut}
className="bg-red-600 text-white px-4 py-2 rounded"
>
Sign Out
</button>

</div>

{/* User Profile */}

{activeSetting==="profile" && (

<div className="bg-white p-6 rounded-xl shadow">

<h3 className="text-xl font-bold mb-4">
User Profile
</h3>

<p>Name: {user.name}</p>

<p>Email: {user.email}</p>

<p>Plan: {user.plan}</p>

</div>

)}

{/* Privacy Policy */}

{activeSetting==="privacy" && (

<div className="bg-white p-6 rounded-xl shadow">

<h3 className="text-xl font-bold mb-4">
Privacy Policy
</h3>

<p>

Your data collected from air quality sensors is used only for
monitoring and analytics purposes. No personal data is shared
with third parties.

</p>

</div>

)}

{/* Feedback */}

{activeSetting==="feedback" && (

<div className="bg-white p-6 rounded-xl shadow">

<h3 className="text-xl font-bold mb-4">
Feedback
</h3>

<form onSubmit={submitFeedback}>

<textarea
placeholder="Write your feedback..."
className="border p-3 w-full mb-4"
/>

<button
type="submit"
className="bg-blue-600 text-white px-4 py-2 rounded"
>

Submit Feedback

</button>

</form>

</div>

)}

{/* Subscription */}

{activeSetting==="subscription" && (

<div className="bg-white p-6 rounded-xl shadow">

<h3 className="text-xl font-bold mb-4">
Subscription Plan
</h3>

<p>Current Plan: Basic</p>

<div className="mt-4">

<button className="bg-green-600 text-white px-4 py-2 rounded mr-4">
Upgrade to Pro
</button>

<button className="bg-gray-500 text-white px-4 py-2 rounded">
Manage Billing
</button>

</div>

</div>

)}

</div>

);

}