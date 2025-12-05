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
import { DollarSign } from "lucide-react";
import { fuelPricesData } from "@/lib/data";

export default function PricingPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold md:text-3xl">Fuel Pricing</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Current Prices</CardTitle>
          <CardDescription>
            View and manage the prices for different fuel types.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fuel Type</TableHead>
                <TableHead className="text-right">Price per Liter</TableHead>
                <TableHead className="w-[100px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fuelPricesData.map((fuel) => (
                <TableRow key={fuel.fuelType}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-muted-foreground" />
                    {fuel.fuelType}
                  </TableCell>
                  <TableCell className="text-right font-mono text-base">
                    ${fuel.price.toFixed(3)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm">Edit Price</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
