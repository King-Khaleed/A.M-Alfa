
'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTransactions } from '@/hooks/use-storage';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { CalendarDays, Download, Filter, TrendingUp, BarChart3 } from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Badge } from '@/components/ui/badge';

export default function ReportsPage() {
  const { transactions } = useTransactions();
  const [dateRange, setDateRange] = useState({
    start: format(subDays(new Date(), 7), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd'),
  });

  // Filter transactions by date range
  const filteredTransactions = useMemo(() => {
    const startDate = startOfDay(new Date(dateRange.start));
    const endDate = endOfDay(new Date(dateRange.end));
    
    return transactions.filter(tx => {
      const txDate = new Date(tx.timestamp);
      return txDate >= startDate && txDate <= endDate;
    });
  }, [transactions, dateRange]);

  // Calculate metrics
  const metrics = useMemo(() => {
    if (filteredTransactions.length === 0) {
      return {
        totalRevenue: 0,
        totalLiters: 0,
        avgTransaction: 0,
        transactionCount: 0,
      };
    }

    const totalRevenue = filteredTransactions.reduce((sum, tx) => sum + tx.totalAmount, 0);
    const totalLiters = filteredTransactions.reduce((sum, tx) => sum + tx.liters, 0);
    const avgTransaction = totalRevenue / filteredTransactions.length;

    return {
      totalRevenue,
      totalLiters,
      avgTransaction,
      transactionCount: filteredTransactions.length,
    };
  }, [filteredTransactions]);

  // Prepare chart data
  const dailyData = useMemo(() => {
    const days: { [key: string]: { revenue: number; liters: number; count: number } } = {};
    
    filteredTransactions.forEach(tx => {
      const date = format(new Date(tx.timestamp), 'MMM dd');
      if (!days[date]) {
        days[date] = { revenue: 0, liters: 0, count: 0 };
      }
      days[date].revenue += tx.totalAmount;
      days[date].liters += tx.liters;
      days[date].count += 1;
    });

    return Object.entries(days).map(([date, data]) => ({
      date,
      revenue: Math.round(data.revenue),
      liters: Math.round(data.liters),
      count: data.count,
    }));
  }, [filteredTransactions]);

  const paymentMethodData = useMemo(() => {
    const methods: { [key: string]: number } = { cash: 0, pos: 0, transfer: 0 };
    
    filteredTransactions.forEach(tx => {
      methods[tx.paymentMethod] += tx.totalAmount;
    });

    return Object.entries(methods)
      .filter(([_, amount]) => amount > 0)
      .map(([method, amount]) => ({
        name: method.toUpperCase(),
        value: Math.round(amount),
      }));
  }, [filteredTransactions]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  const exportToCSV = () => {
    const headers = ['Date', 'Time', 'Attendant', 'Liters', 'Price/L', 'Total', 'Payment Method'];
    const csvRows = [
      headers.join(','),
      ...filteredTransactions.map(tx => [
        format(new Date(tx.timestamp), 'yyyy-MM-dd'),
        format(new Date(tx.timestamp), 'HH:mm:ss'),
        tx.attendantName,
        tx.liters,
        tx.pricePerLiter,
        tx.totalAmount,
        tx.paymentMethod.toUpperCase(),
      ].join(','))
    ];

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fuel-report-${dateRange.start}-to-${dateRange.end}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground">Generate insights from transaction data</p>
        </div>
        <Button onClick={exportToCSV} disabled={filteredTransactions.length === 0}>
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* Date Range Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5" />
            Report Period
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Quick Select</Label>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDateRange({
                    start: format(subDays(new Date(), 1), 'yyyy-MM-dd'),
                    end: format(new Date(), 'yyyy-MM-dd'),
                  })}
                >
                  Yesterday
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDateRange({
                    start: format(subDays(new Date(), 7), 'yyyy-MM-dd'),
                    end: format(new Date(), 'yyyy-MM-dd'),
                  })}
                >
                  Last 7 Days
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const now = new Date();
                    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
                    setDateRange({
                      start: format(firstDay, 'yyyy-MM-dd'),
                      end: format(now, 'yyyy-MM-dd'),
                    });
                  }}
                >
                  This Month
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold">₦{metrics.totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
              <p className="text-sm text-muted-foreground">Total Revenue</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold">{metrics.totalLiters.toLocaleString(undefined, {minimumFractionDigits: 1})} L</div>
              <p className="text-sm text-muted-foreground">Fuel Sold</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold">{metrics.transactionCount}</div>
              <p className="text-sm text-muted-foreground">Transactions</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold">₦{Math.round(metrics.avgTransaction).toLocaleString()}</div>
              <p className="text-sm text-muted-foreground">Avg. Transaction</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="daily">
        <TabsList className="grid w-full md:w-auto md:inline-flex">
          <TabsTrigger value="daily" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Daily Trends
          </TabsTrigger>
          <TabsTrigger value="payment" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Payment Methods
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="daily" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Daily Revenue Trend</CardTitle>
              <CardDescription>
                Revenue generated per day during the selected period
              </CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₦${Number(value).toLocaleString()}`} />
                  <Tooltip 
                    formatter={(value) => [`₦${Number(value).toLocaleString()}`, 'Revenue']}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#0056D2"
                    strokeWidth={2}
                    name="Revenue (₦)"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Daily Fuel Sales</CardTitle>
              <CardDescription>
                Liters sold per day during the selected period
              </CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} unit="L" />
                  <Tooltip 
                    formatter={(value) => [`${Number(value).toLocaleString()} L`, 'Liters']}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Legend />
                  <Bar
                    dataKey="liters"
                    fill="#10B981"
                    name="Liters Sold"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payment">
          <Card>
            <CardHeader>
              <CardTitle>Payment Method Distribution</CardTitle>
              <CardDescription>
                Revenue breakdown by payment method
              </CardDescription>
            </CardHeader>
            <CardContent className="h-96">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={paymentMethodData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {paymentMethodData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value) => [`₦${Number(value).toLocaleString()}`, 'Amount']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-4">
                  <h3 className="font-semibold">Revenue by Payment Method</h3>
                  {paymentMethodData.map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span>{item.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">₦{item.value.toLocaleString()}</div>
                        <div className="text-sm text-muted-foreground">
                          {metrics.totalRevenue > 0 ? `${((item.value / metrics.totalRevenue) * 100).toFixed(1)}%` : '0%'}
                        </div>
                      </div>
                    </div>
                  ))}
                  <Separator />
                  <div className="flex items-center justify-between font-semibold">
                    <span>Total</span>
                    <span>₦{metrics.totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Transaction Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Transactions</CardTitle>
          <CardDescription>
            {filteredTransactions.length} transactions found for the selected period
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-background">
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Date & Time</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Attendant</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Liters</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Total</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">Payment</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-muted-foreground">
                      No transactions found for the selected period
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.slice(0, 50).map((tx) => (
                    <tr key={tx.id} className="border-b hover:bg-muted/50">
                      <td className="py-3 px-4">
                        {format(new Date(tx.timestamp), 'MMM dd, yyyy p')}
                      </td>
                      <td className="py-3 px-4">{tx.attendantName}</td>
                      <td className="py-3 px-4 text-right font-mono">{tx.liters.toFixed(2)}L</td>
                      <td className="py-3 px-4 font-medium text-right font-mono">
                        ₦{tx.totalAmount.toLocaleString(undefined, {minimumFractionDigits: 2})}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Badge variant="outline" className="uppercase">
                          {tx.paymentMethod}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {filteredTransactions.length > 50 && (
            <div className="text-center mt-4">
              <p className="text-sm text-muted-foreground">
                Showing first 50 of {filteredTransactions.length} transactions
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
