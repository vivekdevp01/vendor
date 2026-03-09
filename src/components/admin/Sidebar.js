"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiHome,
  FiUsers,
  FiCheckCircle,
  FiUser,
  FiLogOut,
} from "react-icons/fi";

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { href: "/admin", icon: FiHome, label: "Dashboard" },
    { href: "/admin/vendors", icon: FiUsers, label: "Vendors" },
    { href: "/admin/approvers", icon: FiCheckCircle, label: "Approvers" },
    { href: "/admin/admins", icon: FiUser, label: "Admins" },
  ];

  return (
    <div className="w-64 h-screen border-r border-gray-200 flex flex-col shadow-sm">
      {/* Top logo */}
      <div className="p-5 border-b border-gray-200">
        <h1 className="text-2xl font-semibold text-gray-800">Admin Portal</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center px-4 py-3 rounded-md transition-all duration-150 group ${
                isActive
                  ? "bg-black text-white shadow-inner"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <div
                className={`mr-3 transition-transform group-hover:scale-110 ${
                  isActive ? "text-white" : "text-gray-500"
                }`}
              >
                <item.icon className="w-5 h-5" />
              </div>
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
          className="flex items-center w-full px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-md transition-all duration-150 group"
        >
          <FiLogOut className="w-5 h-5 mr-3 group-hover:text-red-500" />
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
