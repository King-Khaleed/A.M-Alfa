"use client";

import * as React from "react";
import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import {
  Fuel,
  Info,
  ChevronDown,
  Car,
  Bike,
  Truck,
  Loader2,
  CircleDollarSign,
  Droplet,
  MoreVertical,
  Calendar,
  Search,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { salesData } from "@/lib/data";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";

const availableStock = 12450; // Mock data
const currentPrice = 165.0; // Mock data, Admin can edit
const isAdmin = true; // Mock role for view switching

type VehicleType = "Car" | "Bike" | "Truck";

export default function DispensingPage() {
  const { toast } = useToast();
  const [dateTime, setDateTime] = useState(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
  const [liters, setLiters] = useState("");
  const [price, setPrice] = useState(currentPrice);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [vehicleType, setVehicleType] = useState<VehicleType>("Car");
  const [plateNumber, setPlateNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const totalAmount = useMemo(() => {
    const litersNum = parseFloat(liters);
    return isNaN(litersNum) ? 0 : litersNum * price;
  }, [liters, price]);

  const isLitersInvalid = useMemo(() => {
    const litersNum = parseFloat(liters);
    return !isNaN(litersNum) && litersNum > availableStock;
  }, [liters]);

  const handleClearForm = () => {
    setDateTime(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
    setLiters("");
    setPaymentMethod("Cash");
    setVehicleType("Car");
    setPlateNumber("");
    setNotes("");
  };
  
  const handleQuickEntry = (l: number) => {
    if (l > availableStock) {
        toast({
            variant: 'destructive',
            title: 'Not enough stock!',
            description: `Cannot dispense ${l}L, only ${availableStock}L available.`,
        });
        setLiters(availableStock.toString());
    } else {
        setLiters(l.toString());
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLitersInvalid || parseFloat(liters) <= 0) {
      toast({
        variant: "destructive",
        title: "Invalid Input",
        description: "Please check the number of liters.",
      });
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Transaction Recorded",
        description: `${liters}L dispensed for ₦${totalAmount.toFixed(2)}.`,
      });
      handleClearForm();
    }, 1500);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      {/* Dispensing Form Section */}
      <div className="w-full lg:w-2/5">
        <Card>
          <CardHeader>
            <CardTitle>Record Fuel Dispensing</CardTitle>
            <CardDescription>Manual entry per transaction</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                  <Label htmlFor="datetime">Date & Time</Label>
                  <Input
                    id="datetime"
                    type="datetime-local"
                    value={dateTime}
                    onChange={(e) => setDateTime(e.target.value)}
                    max={format(new Date(), "yyyy-MM-dd'T'HH:mm")}
                  />
                </div>
                <div>
                    <Label htmlFor="fuel-type">Fuel Type</Label>
                     <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger className="w-full">
                                <Input id="fuel-type" value="PMS (Petrol)" disabled />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Only PMS available at this station</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
              </div>
              
              <div>
                <Label htmlFor="liters">Liters Dispensed</Label>
                <Input
                  id="liters"
                  type="number"
                  placeholder="0.00"
                  value={liters}
                  onChange={(e) => setLiters(e.target.value)}
                  step="0.1"
                  min="0.1"
                  max={availableStock}
                  className={cn(isLitersInvalid && "border-destructive")}
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Max available: {availableStock.toLocaleString()} L
                </p>
              </div>

               <div>
                <Label htmlFor="price">{isAdmin ? "Set Current Price" : "Current Price"} / Liter</Label>
                <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₦</span>
                    <Input
                    id="price"
                    type="number"
                    value={price.toFixed(2)}
                    onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                    disabled={!isAdmin}
                    className="pl-8"
                    />
                </div>
              </div>

              <div>
                <Label>Total Amount</Label>
                <div className={cn(
                    "text-3xl font-bold p-3 rounded-md border text-center",
                    totalAmount > 10000 ? 'text-green-600 bg-green-50 border-green-200' : 'text-primary'
                )}>
                  ₦ {totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
              
              <div>
                <Label>Payment Method</Label>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="flex gap-4 mt-2">
                    <Label htmlFor="cash" className="flex flex-col items-center gap-2 p-3 border rounded-md cursor-pointer w-full data-[state=checked]:border-primary data-[state=checked]:bg-primary/10">
                        <RadioGroupItem value="Cash" id="cash" className="sr-only"/>
                        <CircleDollarSign className="h-6 w-6"/>
                        <span>Cash</span>
                    </Label>
                     <Label htmlFor="pos" className="flex flex-col items-center gap-2 p-3 border rounded-md cursor-pointer w-full data-[state=checked]:border-primary data-[state=checked]:bg-primary/10">
                        <RadioGroupItem value="POS" id="pos" className="sr-only"/>
                        <Droplet className="h-6 w-6"/>
                        <span>POS</span>
                    </Label>
                     <Label htmlFor="transfer" className="flex flex-col items-center gap-2 p-3 border rounded-md cursor-pointer w-full data-[state=checked]:border-primary data-[state=checked]:bg-primary/10">
                        <RadioGroupItem value="Transfer" id="transfer" className="sr-only"/>
                        <Truck className="h-6 w-6"/>
                        <span>Transfer</span>
                    </Label>
                </RadioGroup>
              </div>

              <Accordion type="single" collapsible>
                <AccordionItem value="item-1">
                  <AccordionTrigger>Add vehicle details (Optional)</AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <div>
                        <Label>Vehicle Type</Label>
                        <div className="flex gap-2 mt-1">
                            <Button variant={vehicleType === 'Car' ? 'secondary' : 'outline'} size="icon" onClick={() => setVehicleType('Car')} type="button"><Car /></Button>
                            <Button variant={vehicleType === 'Bike' ? 'secondary' : 'outline'} size="icon" onClick={() => setVehicleType('Bike')} type="button"><Bike /></Button>
                            <Button variant={vehicleType === 'Truck' ? 'secondary' : 'outline'} size="icon" onClick={() => setVehicleType('Truck')} type="button"><Truck /></Button>
                        </div>
                    </div>
                     <div>
                        <Label htmlFor="plate-number">Plate Number</Label>
                        <Input id="plate-number" value={plateNumber} onChange={e => setPlateNumber(e.target.value)} placeholder="ABC-123DE" />
                    </div>
                    <div>
                        <Label htmlFor="notes">Notes</Label>
                        <Input id="notes" value={notes} onChange={e => setNotes(e.target.value)} placeholder="e.g., Company vehicle" />
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              <div className="flex flex-col sm:flex-row gap-2">
                <Button type="submit" disabled={isLoading || isLitersInvalid || !liters} className="w-full">
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Record Transaction
                </Button>
                <Button type="button" variant="outline" onClick={handleClearForm} className="w-full">
                  Clear Form
                </Button>
              </div>
               <div>
                 <Label>Quick Entry</Label>
                 <div className="grid grid-cols-4 gap-2 mt-2">
                    <Button type="button" variant="secondary" onClick={() => handleQuickEntry(5)}>5L</Button>
                    <Button type="button" variant="secondary" onClick={() => handleQuickEntry(10)}>10L</Button>
                    <Button type="button" variant="secondary" onClick={() => handleQuickEntry(20)}>20L</Button>
                    <Button type="button" variant="secondary" onClick={() => handleQuickEntry(50)}>50L</Button>
                 </div>
               </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions Section */}
      <div className="w-full lg:w-3/5 relative">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>Today's recorded sales</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search..." className="pl-8 w-40"/>
                </div>
                 <Button variant="outline" size="sm" className="gap-1">
                    <Calendar className="h-4 w-4" />
                    Today
                </Button>
                 <Button variant="outline" size="sm">Export CSV</Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="max-h-[400px] overflow-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-background">
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead className="text-right">Liters</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Attendant</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {salesData.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell>{format(sale.date, "p")}</TableCell>
                    <TableCell className="text-right font-mono flex items-center justify-end gap-2">
                      <Fuel className="h-4 w-4 text-muted-foreground"/> {sale.quantity.toFixed(2)}L
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      ₦{sale.totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell>{sale.customerName}</TableCell>
                    <TableCell className="text-right">
                       <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem>View</DropdownMenuItem>
                          <DropdownMenuItem>Edit</DropdownMenuItem>
                           <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter className="justify-between">
            <div className="text-sm text-muted-foreground font-bold">Total</div>
            <div className="text-right">
                <p className="font-bold font-mono">1,240 L</p>
                <p className="font-bold font-mono text-primary">₦ 245,800.00</p>
            </div>
          </CardFooter>
        </Card>

        {/* Shift Summary Card */}
        <div className="fixed bottom-6 right-6 w-full max-w-sm">
             <Card className="shadow-lg">
                <CardHeader className="pb-2">
                    <CardTitle className="text-base">Current Shift Summary</CardTitle>
                    <CardDescription>Attendant: John Doe</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex justify-between items-center text-sm">
                        <span>Total Dispensed:</span>
                        <div className="text-right">
                             <p className="font-mono font-semibold">1,240 L</p>
                             <p className="font-mono font-semibold text-primary">₦245,800.00</p>
                        </div>
                    </div>
                     <div className="flex justify-between items-center text-sm mt-2">
                        <span>Transactions:</span>
                        <span className="font-mono font-semibold">5</span>
                    </div>
                    <div className="mt-3">
                        <Label className="text-xs">Shift Progress (75%)</Label>
                        <Progress value={75} className="h-2 mt-1"/>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
