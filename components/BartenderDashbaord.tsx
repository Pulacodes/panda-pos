'use client';

import React from 'react'
import Sidebar from './Sidebar';
import { Roles } from '@/types';
import { useState } from 'react';


const BartenderDashbaord = () => {
  const [activeSection, setActiveSection] = useState("orders");
  return (
    <>
    <div>BartenderDashbaord</div>
    <Sidebar role={Roles.BARTENDER} onNavigate={setActiveSection} activeSection={activeSection} />
    </>
  )
}

export default BartenderDashbaord



  
    