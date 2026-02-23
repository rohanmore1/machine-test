import React, { useEffect, useState } from 'react'
import axios from '../api/axios'

export default function ProjectList(){
  const [projects, setProjects] = useState([]);
  const [page, setPage] = useState(1);

  useEffect(()=>{ fetchList(); }, [page]);

  async function fetchList(){
    try{
      const res = await axios.get(`/projects?page=${page}&limit=5`);
      setProjects(res.data.data || []);
    }catch(err){ setProjects([]); }
  }

  return (
    <div>
    
    </div>
  )
}
