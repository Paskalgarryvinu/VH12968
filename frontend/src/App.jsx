import React, { useEffect, useState, useRef } from 'react';

const API = 'http://localhost:4000/api/notifications';
const STORAGE_KEY = 'readNotificationIds_simple_v1';

function loadReadIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function saveReadIds(set) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(set)));
  } catch {}
}

export default function App() {

  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const readIdsRef = useRef(loadReadIds());
  const controllerRef = useRef(null);


  useEffect(() => {

    if (controllerRef.current) {
      controllerRef.current.abort();
    }

    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(null);


    const params = new URLSearchParams();

    params.set("limit","20");
    params.set("page","1");

    if(filter !== "All"){
      params.set(
        "notification_type",
        filter
      );
    }


    fetch(`${API}?${params}`, {
      signal: controller.signal
    })

    .then(res=>{
      if(!res.ok){
        throw new Error("Server Error");
      }

      return res.json();
    })


    .then(body=>{

      console.log("NOTIFICATION DATA:",body);


      // Handles different API response formats
      const data =
        body.data ||
        body.notifications ||
        body.results ||
        body ||
        [];


      setItems(data);

      setLoading(false);

    })


    .catch(err=>{

      if(err.name==="AbortError")
        return;


      setError(
        "Unable to load notifications"
      );

      setLoading(false);

    });



    return ()=>controller.abort();


  },[filter]);



  function getId(item){

    return (
      item.id ||
      item.notification_id ||
      item.notificationId ||
      JSON.stringify(item).slice(0,10)
    );

  }



  function markRead(id){

    const set = readIdsRef.current;

    set.add(id);

    saveReadIds(set);


    setItems(prev=>
      prev.map(item=>
        getId(item)===id
        ?
        {...item,_read:true}
        :
        item
      )
    );

  }



  function getType(item){

    return (
      item.notification_type ||
      item.notificationType ||
      item.type ||
      item.category ||
      "Alert"
    );

  }



  function getMessage(item){

    return (
      item.message ||
      item.body ||
      item.notification_message ||
      item.notificationMessage ||
      item.description ||
      item.title ||
      "No message available"
    );

  }



  function getDate(item){

    return (
      item.createdAt ||
      item.created_at ||
      item.createdDate ||
      item.timestamp ||
      item.date ||
      "Recently"
    );

  }



  const readSet = readIdsRef.current;



  return (

<div className="min-h-screen bg-gray-100 p-6 text-gray-900">

<div className="max-w-3xl mx-auto">


<div className="bg-white p-6 rounded-lg shadow mb-6">

<h1 className="text-3xl font-bold">
📢 Notifications
</h1>


<p className="text-gray-600">
Click notification to mark it as read
</p>

</div>



<div className="flex gap-3 mb-6">


{
["All","Placement","Result","Event"]
.map(f=>(

<button

key={f}

onClick={()=>setFilter(f)}

className={
`px-4 py-2 rounded ${
filter===f
?
"bg-blue-600 text-white"
:
"bg-white border"
}`
}

>

{f}

</button>

))
}


</div>



{
loading &&
<div className="bg-blue-100 p-4 rounded">
Loading notifications...
</div>
}



{
error &&
<div className="bg-red-100 p-4 rounded">
{error}
</div>
}




<div className="space-y-4">


{
items.map(item=>{


const id=getId(item);

const isRead =
readSet.has(id)
||
item._read;



return (

<div

key={id}

onClick={()=>markRead(id)}

className={

`bg-white p-5 rounded-lg shadow border-l-4 cursor-pointer

${isRead
?
"border-gray-300 opacity-70"
:
"border-blue-600"
}
`

}

>


<div className="flex justify-between">


<div>


<span className="text-xs bg-purple-100 px-2 py-1 rounded">

{getType(item)}

</span>



<h2 className="font-semibold text-lg mt-3">

{getMessage(item)}

</h2>


</div>



<div className="text-sm text-gray-500">

{getDate(item)}

</div>


</div>



</div>

);


})

}



</div>



</div>

</div>


  );

}