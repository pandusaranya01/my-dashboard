export default function Sidebar({setActivePage}){

return(

<div className="w-64 bg-blue-600 text-white p-6">

<h1 className="text-2xl font-bold mb-10">VayuShield</h1>

<ul className="space-y-4">

<li onClick={()=>setActivePage("dashboard")} className="cursor-pointer">
Dashboard
</li>

<li onClick={()=>setActivePage("devices")} className="cursor-pointer">
Devices
</li>

<li onClick={()=>setActivePage("maintenance")} className="cursor-pointer">
Maintenance
</li>

<li onClick={()=>setActivePage("analytics")} className="cursor-pointer">
Analytics
</li>

<li onClick={()=>setActivePage("settings")} className="cursor-pointer">
Settings
</li>

</ul>

</div>

);

}