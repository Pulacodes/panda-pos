'use client';

import { FiHome, FiUsers, FiDatabase, FiDollarSign, FiClipboard, FiBook, FiLogOut } from "react-icons/fi";
import { BiDrink } from "react-icons/bi";
import { MdTableBar, MdPointOfSale } from "react-icons/md";
import { Roles, SidebarProps, MenuItem } from "@/types";

export default function Sidebar({ role, onNavigate, activeSection }: SidebarProps) {
    const menuItems: Record<Roles, MenuItem[]> = {
        [Roles.ADMIN]: [
          { icon: <FiHome size={24} />, label: "Dashboard", id: "dashboard" },
          { icon: <FiUsers size={24} />, label: "Users", id: "users" },
          { icon: <FiDatabase size={24} />, label: "Inventory", id: "inventory" },
          { icon: <FiDollarSign size={24} />, label: "Orders", id: "orders" }
        ],
        [Roles.BARTENDER]: [
          { icon: <BiDrink size={24} />, label: "Orders", id: "orders" },
          { icon: <FiDatabase size={24} />, label: "Stock", id: "stock" },
          { icon: <FiBook size={24} />, label: "Recipes", id: "recipes" }
        ],
        [Roles.WAITER]: [
          { icon: <MdTableBar size={24} />, label: "Tables", id: "tables" },
          { icon: <MdPointOfSale size={24} />, label: "Orders", id: "orders" },
          { icon: <FiClipboard size={24} />, label: "Summary", id: "summary" }
        ]
      };
    
      return (
        <div className="w-64 h-screen bg-dark-card fixed left-0 top-0 p-4">
          <div className="flex items-center justify-center mb-8">
            <h1 className="text-2xl font-bold text-primary">NightClub POS</h1>
          </div>
          <div className="space-y-2">
            {menuItems[role].map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${activeSection === item.id ? "bg-primary text-white" : "text-gray-400 hover:bg-dark-secondary"}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
            <button className="w-full flex items-center space-x-3 p-3 rounded-lg text-destructive hover:bg-dark-secondary mt-auto">
              <FiLogOut size={24} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      );
  }
  