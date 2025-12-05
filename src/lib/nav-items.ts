import {
    Home,
    ShoppingCart,
    Package,
    DollarSign,
    CreditCard,
    BarChart,
    Fuel,
    Clock,
    Bell,
    Settings,
  } from "lucide-react";
  
  export const navItems = [
    { href: "/dashboard", icon: Home, label: "Dashboard" },
    { href: "/dashboard/sales", icon: ShoppingCart, label: "Sales" },
    { href: "/dashboard/dispensing", icon: Fuel, label: "Dispensing" },
    { href: "/dashboard/shifts", icon: Clock, label: "Shift Management" },
    { href: "/dashboard/inventory", icon: Package, label: "Inventory" },
    { href: "/dashboard/alerts", icon: Bell, label: "Alerts" },
    { href: "/dashboard/pricing", icon: DollarSign, label: "Price Setting" },
    { href: "/dashboard/expenses", icon: CreditCard, label: "Expenses" },
    { href: "/dashboard/reports", icon: BarChart, label: "Reports" },
    { href: "/dashboard/settings", icon: Settings, label: "Settings" },
  ];
  