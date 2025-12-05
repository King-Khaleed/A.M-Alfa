"use client";

import * as React from "react";
import { addDays, format } from "date-fns";
import { DateRange } from "react-day-picker";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDown,
  ArrowUp,
  Calendar as CalendarIcon,
  Download,
  DollarSign,
  Droplets,
  TrendingUp,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const hourlySalesData = Array.from({ length: 15 }, (_, i) => ({
  hour: `${i + 6}:00`,
  sales: Math.floor(Math.random() * 2000) + 500,
  lastWeek: Math.floor(Math.random() * 1800) + 400,
}));

const paymentMethodData = [
  { name: "Cash", value: 45670, color: "#0088FE" },
  { name: "POS", value: 39870, color: "#00C49F" },
  { name: "Transfer", value: 14560, color: "#FFBB28" },
];

const peakHoursData = [
    { hour: "4:00 PM", sales: 23, revenue: 4500.50, trend: 12 },
    { hour: "12:00 PM", sales: 21, revenue: 4100.00, trend: -5 },
    { hour: "6:00 PM", sales: 19, revenue: 3850.75, trend: 8 },
]

export default function ReportsPage() {
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: new Date(),
    to: new Date(),
  });

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm -mx-6 -mt-6 px-6 pt-6 pb-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-semibold md:text-3xl">Reports</h1>
          <Button>
            <Download className="mr-2 h-4 w-4" />
            Export Page
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="date"
                variant={"outline"}
                className={cn(
                  "w-[300px] justify-start text-left font-normal",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date?.from ? (
                  date.to ? (
                    <>
                      {format(date.from, "LLL dd, y")} -{" "}
                      {format(date.to, "LLL dd, y")}
                    </>
                  ) : (
                    format(date.from, "LLL dd, y")
                  )
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={date?.from}
                selected={date}
                onSelect={setDate}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
          {/* Placeholder for more filters */}
        </div>
      </div>

      {/* Daily Sales Report */}
      <div className="flex flex-col gap-6">
        <h2 className="text-xl font-semibold text-foreground">Daily Sales Report</h2>

        {/* Executive Summary */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Fuel Sold</CardTitle>
              <Droplets className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1,240 L</div>
              <p className="text-xs text-muted-foreground flex items-center">
                <ArrowUp className="h-4 w-4 text-green-500" />
                <span className="text-green-500 mr-1">+5.2%</span> vs yesterday
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₦245,800.00</div>
              <p className="text-xs text-muted-foreground flex items-center">
                 <ArrowUp className="h-4 w-4 text-green-500" />
                 <span className="text-green-500 mr-1">+8.1%</span> vs yesterday
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Transaction</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₦4,237.93</div>
               <p className="text-xs text-muted-foreground flex items-center">
                 <ArrowDown className="h-4 w-4 text-red-500" />
                 <span className="text-red-500 mr-1">-1.2%</span> vs yesterday
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle>Hourly Breakdown</CardTitle>
                    <CardDescription>Sales activity from 6 AM to 9 PM</CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={hourlySalesData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="hour" fontSize={12} tickLine={false} axisLine={false}/>
                            <YAxis fontSize={12} tickLine={false} axisLine={false} unit="L"/>
                            <Tooltip
                                cursor={{ fill: 'hsl(var(--muted))' }}
                                contentStyle={{
                                    backgroundColor: "hsl(var(--background))",
                                    borderColor: "hsl(var(--border))",
                                }}
                            />
                            <Legend />
                            <Bar dataKey="sales" name="Today" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="lastWeek" name="Same Day Last Week" fill="hsl(var(--primary))" barSize={1} opacity={0.3} radius={[4, 4, 0, 0]}/>
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Payment Methods</CardTitle>
                    <CardDescription>Distribution of transactions</CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                             <Pie
                                data={paymentMethodData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={100}
                                dataKey="value"
                                nameKey="name"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {paymentMethodData.map((entry) => (
                                    <Cell key={entry.name} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "hsl(var(--background))",
                                    borderColor: "hsl(var(--border))",
                                }}
                            />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>Peak Hours Analysis</CardTitle>
                <CardDescription>Top 3 busiest hours of the day.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Hour</TableHead>
                            <TableHead className="text-right">Transactions</TableHead>
                            <TableHead className="text-right">Revenue (₦)</TableHead>
                            <TableHead className="text-right">Trend vs Avg.</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {peakHoursData.map(data => (
                            <TableRow key={data.hour}>
                                <TableCell className="font-medium">{data.hour}</TableCell>
                                <TableCell className="text-right">{data.sales}</TableCell>
                                <TableCell className="text-right">{data.revenue.toLocaleString(undefined, {minimumFractionDigits: 2})}</TableCell>
                                <TableCell className={cn("text-right font-medium flex items-center justify-end", data.trend > 0 ? "text-green-500" : "text-red-500")}>
                                     {data.trend > 0 ? <ArrowUp className="h-4 w-4"/> : <ArrowDown className="h-4 w-4"/>}
                                    {Math.abs(data.trend)}%
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
