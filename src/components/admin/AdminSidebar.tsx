
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  Gift,
  Star,
  BarChart,
  LineChart,
  PieChart,
  Megaphone,
  Menu,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";

const AdminSidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.userReducer);
  
  const sidebarItems = [
    {
      title: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Products",
      href: "/admin/products",
      icon: Package,
    },
    {
      title: "Customers",
      href: "/admin/customers",
      icon: Users,
    },
    {
      title: "Orders",
      href: "/admin/orders",
      icon: ShoppingCart,
    },
    {
      title: "Coupons",
      href: "/admin/coupons",
      icon: Gift,
    },
    {
      title: "Marketing",
      href: "/admin/marketing",
      icon: Megaphone,
    },
    {
      title: "User Reviews",
      href: "/admin/user-reviews",
      icon: Star,
    },
    {
      title: "Charts",
      icon: BarChart,
      subItems: [
        {
          title: "Bar Chart",
          href: "/admin/charts/bar",
          icon: BarChart,
        },
        {
          title: "Line Chart",
          href: "/admin/charts/line",
          icon: LineChart,
        },
        {
          title: "Pie Chart",
          href: "/admin/charts/pie",
          icon: PieChart,
        },
      ],
    },
  ];

  const toggleSidebar = () => setIsOpen(!isOpen);

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);

  const toggleSubmenu = (title: string) => {
    setOpenSubmenu(openSubmenu === title ? null : title);
  };

  if (!user || user.role !== "admin") return null;

  return (
    <>
      <div className="fixed top-16 left-0 z-[100] p-4 lg:hidden">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleSidebar}
          className="bg-terracotta text-white hover:bg-terracotta/90"
        >
          <Menu />
        </Button>
      </div>

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 shadow-sm transition-transform lg:translate-x-0 lg:static lg:w-64",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b">
          <Link to="/admin/dashboard" className="flex items-center space-x-2">
            <LayoutDashboard className="w-6 h-6 text-terracotta" />
            <span className="text-xl font-semibold">Admin Panel</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-terracotta hover:bg-terracotta/10"
            onClick={toggleSidebar}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="p-4 space-y-1">
          {sidebarItems.map((item) => {
            if (item.subItems) {
              return (
                <div key={item.title}>
                  <button
                    className="flex items-center justify-between w-full p-2 rounded-md hover:bg-gray-100"
                    onClick={() => toggleSubmenu(item.title)}
                  >
                    <div className="flex items-center">
                      <item.icon className="mr-2 h-5 w-5 text-gray-600" />
                      <span className="font-medium">{item.title}</span>
                    </div>
                    <span
                      className={`transition-transform ${
                        openSubmenu === item.title ? "rotate-180" : ""
                      }`}
                    >
                      ▼
                    </span>
                  </button>
                  {openSubmenu === item.title && (
                    <div className="pl-8 mt-1 space-y-1">
                      {item.subItems.map((subItem) => (
                        <Link
                          key={subItem.href}
                          to={subItem.href}
                          className={cn(
                            "flex items-center p-2 rounded-md",
                            isActive(subItem.href)
                              ? "bg-terracotta/10 text-terracotta"
                              : "hover:bg-gray-100"
                          )}
                          onClick={toggleSidebar}
                        >
                          <subItem.icon className="mr-2 h-4 w-4" />
                          <span className="text-sm">{subItem.title}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center p-2 rounded-md",
                  isActive(item.href)
                    ? "bg-terracotta/10 text-terracotta"
                    : "hover:bg-gray-100"
                )}
                onClick={toggleSidebar}
              >
                <item.icon className="mr-2 h-5 w-5" />
                <span className="font-medium">{item.title}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={toggleSidebar}
        />
      )}
    </>
  );
};

export default AdminSidebar;
