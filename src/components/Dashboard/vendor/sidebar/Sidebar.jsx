"use client";

import { VendorLinks } from "@/utils/sidebarLink";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiLogOut } from "react-icons/fi";

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-800">Vendor Portal</h1>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {VendorLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href || "/dashboard/vendor-details"}
            className={`flex items-center px-4 py-3 gap-2 rounded-lg transition-colors ${
              pathname.includes("details")
                ? "bg-black text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {/* <item.icon className="w-5 h-5 mr-3" /> */}
            {item.icon}
            <span>{item.name}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t  border-gray-200">
        <button
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
          className="flex items-center w-full px-4 py-3 cursor-pointer hover:bg-gray-100 text-gray-600 rounded-lg transition-colors"
        >
          <FiLogOut className="w-5 h-5 mr-3" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
