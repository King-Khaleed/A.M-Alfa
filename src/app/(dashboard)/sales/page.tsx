
"use client";

import { PlusCircle, File, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useTransactions } from "@/hooks/use-storage";
import { format } from "date-fns";
import { EmptyState } from "@/components/empty-state";

export default function SalesPage() {
  const { transactions } = useTransactions();
  const router = useRouter();

  return (
    <Tabs defaultValue="all">
      <div className="flex items-center">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="petrol" disabled>Petrol</TabsTrigger>
          <TabsTrigger value="diesel" disabled>Diesel</TabsTrigger>
          <TabsTrigger value="premium" className="hidden sm:flex" disabled>
            Premium
          </TabsTrigger>
        </TabsList>
        <div className="ml-auto flex items-center gap-2">
          <Button size="sm" variant="outline" className="h-8 gap-1">
            <File className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
              Export
            </span>
          </Button>
          <Button size="sm" className="h-8 gap-1" onClick={() => router.push('/dashboard/dispensing')}>
            <PlusCircle className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
              Add Sale
            </span>
          </Button>
        </div>
      </div>
      <TabsContent value="all">
        <Card>
          <CardHeader>
            <CardTitle>Sales</CardTitle>
            <CardDescription>
              Manage your fuel sales and view transaction history.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {transactions.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="hidden w-[100px] sm:table-cell">
                      ID
                    </TableHead>
                    <TableHead>Attendant</TableHead>
                    <TableHead>Fuel Type</TableHead>
                    <TableHead className="hidden md:table-cell">
                      Quantity (L)
                    </TableHead>
                    <TableHead className="hidden md:table-cell">
                      Payment
                    </TableHead>
                    <TableHead className="hidden md:table-cell">Date</TableHead>
                    <TableHead className="text-right">
                      Total
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell className="hidden sm:table-cell">{`#${sale.id.slice(-6)}`}</TableCell>
                      <TableCell className="font-medium">{sale.attendantName}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{sale.fuelType}</Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {sale.liters.toFixed(2)}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                         <Badge variant="secondary">{sale.paymentMethod}</Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {format(new Date(sale.timestamp), "PPP p")}
                      </TableCell>
                      <TableCell className="text-right">
                        ₦{sale.totalAmount.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
                <EmptyState 
                    icon={ShoppingCart}
                    title="No sales yet"
                    description="You haven't recorded any sales. The first transaction will appear here."
                    action={{
                        label: "Record a Sale",
                        onClick: () => router.push('/dashboard/dispensing')
                    }}
                />
            )}
          </CardContent>
          {transactions.length > 0 && (
            <CardFooter>
              <div className="text-xs text-muted-foreground">
                Showing <strong>1-{transactions.length}</strong> of <strong>{transactions.length}</strong> sales
              </div>
            </CardFooter>
          )}
        </Card>
      </TabsContent>
    </Tabs>
  );
}
