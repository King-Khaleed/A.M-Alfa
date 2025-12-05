import { PlusCircle, File } from "lucide-react";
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
import { salesData } from "@/lib/data";
import { format } from "date-fns";

export default function SalesPage() {
  return (
    <Tabs defaultValue="all">
      <div className="flex items-center">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="petrol">Petrol</TabsTrigger>
          <TabsTrigger value="diesel">Diesel</TabsTrigger>
          <TabsTrigger value="premium" className="hidden sm:flex">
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
          <Button size="sm" className="h-8 gap-1">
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="hidden w-[100px] sm:table-cell">
                    ID
                  </TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Fuel Type</TableHead>
                  <TableHead className="hidden md:table-cell">
                    Quantity (L)
                  </TableHead>
                  <TableHead className="hidden md:table-cell">
                    Payment
                  </TableHead>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                  <TableHead>
                    <span className="sr-only">Total</span>
                  </TableHead>
                   <TableHead>
                    Total
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {salesData.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell className="hidden sm:table-cell">{`#${sale.id.padStart(4, '0')}`}</TableCell>
                    <TableCell className="font-medium">{sale.customerName}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{sale.fuelType}</Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {sale.quantity.toFixed(2)}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                       <Badge variant="secondary">{sale.paymentMethod}</Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {format(sale.date, "PPP")}
                    </TableCell>
                    <TableCell className="text-right">
                      ${sale.totalPrice.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter>
            <div className="text-xs text-muted-foreground">
              Showing <strong>1-{salesData.length}</strong> of <strong>{salesData.length}</strong> sales
            </div>
          </CardFooter>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
