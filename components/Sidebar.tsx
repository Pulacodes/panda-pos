'use client';

import { FiHome, FiUsers, FiDatabase, FiDollarSign, FiClipboard, FiLogOut } from "react-icons/fi";
import { Roles, SidebarProps, MenuItem } from "@/types";
import { signOut } from "next-auth/react";
import Image from "next/image";
export default function Sidebar({ role, onNavigate, activeSection }: SidebarProps) {
    const menuItems: Record<Roles, MenuItem[]> = {
        [Roles.ADMIN]: [
          { icon: <FiHome size={24} />, label: "Dashboard", id: "dashboard" },
          { icon: <FiUsers size={24} />, label: "Users", id: "users" },
          { icon: <FiDatabase size={24} />, label: "Inventory", id: "inventory" },
          { icon: <FiDollarSign size={24} />, label: "Orders", id: "orders" }
        ],
        [Roles.BARTENDER]: [
          { icon: <FiUsers size={24} />, label: "Users", id: "users" },
          { icon: <FiDollarSign size={24} />, label: "Orders", id: "orders" },
          { icon: <FiClipboard size={24} />, label: "Closed Tabs", id: "closed-tabs" }
        ],
        [Roles.WAITRESS]: [
          { icon: <FiUsers size={24} />, label: "Users", id: "users" },
          { icon: <FiDollarSign size={24} />, label: "Orders", id: "orders" },
          { icon: <FiClipboard size={24} />, label: "Closed Tabs", id: "closed-tabs" }
        ]
      };
    
      return (
        <div className="w-64 h-screen bg-black text-white fixed left-0 top-0 p-4">
          <div className="flex items-center justify-center mb-8">
          <Image
              width={100}
              height={100}
              src="/blogo.jpg"
              alt="Panda logo"
              className="rounded-full"
            />
          </div>
          <div className="space-y-2">
            {menuItems[role].map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${activeSection === item.id ? "bg-white text-black" : "text-white hover:bg-dark-secondary"}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
            <button className="w-full flex items-center space-x-3 p-3 rounded-lg text-destructive hover:bg-dark-secondary mt-auto" onClick={() => signOut()}>
              <FiLogOut size={24} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      );
  }
  