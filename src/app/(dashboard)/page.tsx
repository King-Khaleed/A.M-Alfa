
"use client";

import {
  DollarSign,
  CreditCard,
  Package,
  Activity,
} from "lucide-react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTransactions, useInventory, useShifts } from '@/hooks/use-storage';
import { useEffect, useState } from 'react';

const chartData = [
  { month: "January", total: 1200 },
  { month: "February", total: 2100 },
  { month: "March", total: 1800 },
  { month: "April", total: 2780 },
  { month: "May", total: 1890 },
  { month: "June", total: 2390 },
];


export default function Dashboard() {
  const { transactions } = useTransactions();
  const { inventory } = useInventory();
  const { activeShift } = useShifts();

  const todayTransactions = transactions.filter(tx => {
    const txDate = new Date(tx.timestamp);
    const today = new Date();
    return txDate.getDate() === today.getDate() && 
           txDate.getMonth() === today.getMonth() && 
           txDate.getFullYear() === today.getFullYear();
  });

  const todayRevenue = todayTransactions.reduce((sum, tx) => sum + tx.totalAmount, 0);
  const todaySalesCount = todayTransactions.length;
  const inventoryValue = (inventory?.currentStock || 0) * (inventory?.pricePerLiter || 0);
  
  // Expenses are not yet implemented in hooks, using placeholder
  const todayExpenses = 573.00;

  return (
    <div className="flex-1 space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{todayRevenue.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
            <p className="text-xs text-muted-foreground">
              From {todaySalesCount} transactions
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Sales Count</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{todaySalesCount}</div>
            <p className="text-xs text-muted-foreground">
              {activeShift ? `Shift ongoing` : `No active shift`}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Inventory Value
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{inventoryValue.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
            <p className="text-xs text-muted-foreground">
              {(inventory?.currentStock || 0).toLocaleString()} L in stock
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{todayExpenses.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              (Placeholder)
            </p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="month"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `₦${value}`}
                />
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted"/>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--background))",
                    borderColor: "hsl(var(--border))",
                  }}
                />
                <Area type="monotone" dataKey="total" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorUv)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
            <CardDescription>
              You made {todaySalesCount} sales today.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {todayTransactions.slice(0, 5).map(sale => (
                 <div className="flex items-center" key={sale.id}>
                 <Avatar className="h-9 w-9">
                   <AvatarImage src={`https://i.pravatar.cc/150?u=${sale.attendantId}`} alt="Avatar" />
                   <AvatarFallback>{sale.attendantName.charAt(0)}</AvatarFallback>
                 </Avatar>
                 <div className="ml-4 space-y-1">
                   <p className="text-sm font-medium leading-none">{sale.attendantName}</p>
                   <p className="text-sm text-muted-foreground">{sale.vehicleType || sale.paymentMethod}</p>
                 </div>
                 <div className="ml-auto font-medium text-right">
                    <p>+₦{sale.totalAmount.toFixed(2)}</p>
                    <p className="text-sm text-muted-foreground">{sale.liters.toFixed(1)}L</p>
                </div>
               </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
