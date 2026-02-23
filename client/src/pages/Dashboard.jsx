import React, { useEffect, useState } from 'react'
import TaskList from './TaskList'

export default function Dashboard(){
  const [user, setUser] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(()=>{
    const u = localStorage.getItem('user');
    if(u) setUser(JSON.parse(u));
  }, []);

  const triggerRefresh = ()=> setRefreshKey(k=>k+1);

  return (
    <div style={{ padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
     
      <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
        <TaskList key={`tasks-${refreshKey}`} currentUser={user} onDone={triggerRefresh} />
      </div>
    </div>
  )
}


