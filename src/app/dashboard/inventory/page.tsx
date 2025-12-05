import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { inventoryData } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Fuel, TrendingUp, AlertTriangle } from "lucide-react";

export default function InventoryPage() {
  return (
    <div className="flex flex-col gap-4">
       <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold md:text-3xl">Inventory Status</h1>
        <Button>Reconcile All</Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {inventoryData.map((item) => {
          const percentage = (item.quantity / item.capacity) * 100;
          const isLow = item.quantity < item.reorderPoint;
          return (
            <Card key={item.id}>
              <CardHeader className="pb-2">
                 <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{item.fuelType}</CardTitle>
                  <Fuel className="h-6 w-6 text-muted-foreground" />
                </div>
                <CardDescription>
                  Tank capacity: {item.capacity.toLocaleString()} Liters
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{item.quantity.toLocaleString()} L</div>
                <p className="text-xs text-muted-foreground">
                  {percentage.toFixed(1)}% full
                </p>
              </CardContent>
              <CardFooter className="flex flex-col items-start gap-2">
                <Progress value={percentage} aria-label={`${percentage.toFixed(1)}% full`} />
                 {isLow && (
                  <div className="flex items-center text-sm font-medium text-destructive">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    Low stock - Reorder point: {item.reorderPoint.toLocaleString()} L
                  </div>
                )}
                 {!isLow && (
                  <div className="flex items-center text-sm font-medium text-muted-foreground">
                     Reorder at {item.reorderPoint.toLocaleString()} L
                  </div>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
