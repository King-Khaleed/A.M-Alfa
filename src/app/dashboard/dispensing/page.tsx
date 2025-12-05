
"use client";

import * as React from "react";
import { useState, useMemo, useEffect } from "react";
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
import {
  Fuel,
  Info,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { useTransactions, useShifts, useInventory } from '@/hooks/use-storage';
import { authService } from '@/lib/auth';
import type { FuelTransaction } from "@/lib/types";

type VehicleType = "car" | "bike" | "truck";

export default function DispensingPage() {
  const { toast } = useToast();
  const { transactions: recentTransactions, addTransaction } = useTransactions();
  const { activeShift } = useShifts();
  const { inventory, refreshInventory } = useInventory();
  const currentUser = authService.getCurrentUser();

  const [dateTime, setDateTime] = useState("");
  const [maxDateTime, setMaxDateTime] = useState("");
  const [liters, setLiters] = useState("");
  const [price, setPrice] = useState(inventory?.pricePerLiter || 165);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [vehicleType, setVehicleType] = useState<VehicleType>("car");
  const [plateNumber, setPlateNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const availableStock = inventory?.currentStock || 0;
  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    const now = format(new Date(), "yyyy-MM-dd'T'HH:mm");
    setDateTime(now);
    setMaxDateTime(now);
  }, []);

  useEffect(() => {
    if (inventory) {
      setPrice(inventory.pricePerLiter);
    }
  }, [inventory]);

  const totalAmount = useMemo(() => {
    const litersNum = parseFloat(liters);
    return isNaN(litersNum) ? 0 : litersNum * price;
  }, [liters, price]);

  const isLitersInvalid = useMemo(() => {
    const litersNum = parseFloat(liters);
    return !isNaN(litersNum) && litersNum > availableStock;
  }, [liters, availableStock]);

  const handleClearForm = () => {
    setDateTime(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
    setLiters("");
    setPaymentMethod("cash");
    setVehicleType("car");
    setPlateNumber("");
    setNotes("");
  };
  
  const handleQuickEntry = (l: number) => {
    if (l > availableStock) {
        toast({
            variant: 'destructive',
            title: 'Not enough stock!',
            description: `Cannot dispense ${l}L, only ${availableStock.toLocaleString()}L available.`,
        });
        setLiters(availableStock.toString());
    } else {
        setLiters(l.toString());
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const litersNum = parseFloat(liters);
     const validationError = (liters: number) => {
      if (liters <= 0) {
        return 'Liters must be greater than 0';
      }
      if (inventory && liters > inventory.currentStock) {
        return `Cannot dispense more than available stock (${inventory.currentStock.toLocaleString()}L)`;
      }
      return null;
    };

    const error = validationError(litersNum);
    if (error) {
      toast({
        variant: "destructive",
        title: "Invalid Input",
        description: error,
      });
      return;
    }

     if (!currentUser || !activeShift) {
      toast({
        variant: "destructive",
        title: "Action Not Allowed",
        description: "You must be logged in and have an active shift to record a transaction.",
      });
      return;
    }
    
    setIsLoading(true);

    const newTransaction: Omit<FuelTransaction, 'id'> = {
        timestamp: new Date(dateTime).toISOString(),
        attendantId: currentUser.id,
        attendantName: currentUser.name,
        fuelType: 'PMS',
        liters: parseFloat(liters),
        pricePerLiter: price,
        totalAmount: totalAmount,
        paymentMethod: paymentMethod as 'cash' | 'pos' | 'transfer',
        vehiclePlate: plateNumber || undefined,
        vehicleType: vehicleType as 'car' | 'bike' | 'truck' | undefined,
        notes: notes || undefined,
        shiftId: activeShift.id,
        synced: false,
    };
    
    try {
        addTransaction(newTransaction);
        toast({
            title: "Transaction Recorded",
            description: `${newTransaction.liters}L sold for ₦${newTransaction.totalAmount.toFixed(2)}.`,
        });
        refreshInventory(); // Re-fetch inventory to update stock display
        handleClearForm();
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Failed to record transaction",
            description: error instanceof Error ? error.message : "An unknown error occurred",
        });
    } finally {
        setIsLoading(false);
    }
  };

  const todayTransactions = recentTransactions.filter(tx => {
    const txDate = new Date(tx.timestamp);
    const today = new Date();
    return txDate.getDate() === today.getDate() && 
           txDate.getMonth() === today.getMonth() && 
           txDate.getFullYear() === today.getFullYear();
  });
  
  const todayTotalLiters = todayTransactions.reduce((sum, tx) => sum + tx.liters, 0);
  const todayTotalAmount = todayTransactions.reduce((sum, tx) => sum + tx.totalAmount, 0);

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
                    max={maxDateTime}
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
                        <RadioGroupItem value="cash" id="cash" className="sr-only"/>
                        <CircleDollarSign className="h-6 w-6"/>
                        <span>Cash</span>
                    </Label>
                     <Label htmlFor="pos" className="flex flex-col items-center gap-2 p-3 border rounded-md cursor-pointer w-full data-[state=checked]:border-primary data-[state=checked]:bg-primary/10">
                        <RadioGroupItem value="pos" id="pos" className="sr-only"/>
                        <Droplet className="h-6 w-6"/>
                        <span>POS</span>
                    </Label>
                     <Label htmlFor="transfer" className="flex flex-col items-center gap-2 p-3 border rounded-md cursor-pointer w-full data-[state=checked]:border-primary data-[state=checked]:bg-primary/10">
                        <RadioGroupItem value="transfer" id="transfer" className="sr-only"/>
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
                            <Button variant={vehicleType === 'car' ? 'secondary' : 'outline'} size="icon" onClick={() => setVehicleType('car')} type="button"><Car /></Button>
                            <Button variant={vehicleType === 'bike' ? 'secondary' : 'outline'} size="icon" onClick={() => setVehicleType('bike')} type="button"><Bike /></Button>
                            <Button variant={vehicleType === 'truck' ? 'secondary' : 'outline'} size="icon" onClick={() => setVehicleType('truck')} type="button"><Truck /></Button>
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
                <Button type="submit" disabled={isLoading || !liters || !activeShift} className="w-full">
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
                {todayTransactions.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell>{format(new Date(sale.timestamp), "p")}</TableCell>
                    <TableCell className="text-right font-mono flex items-center justify-end gap-2">
                      <Fuel className="h-4 w-4 text-muted-foreground"/> {sale.liters.toFixed(2)}L
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      ₦{sale.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell>{sale.attendantName}</TableCell>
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
                <p className="font-bold font-mono">{todayTotalLiters.toLocaleString()} L</p>
                <p className="font-bold font-mono text-primary">₦ {todayTotalAmount.toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
            </div>
          </CardFooter>
        </Card>

        {/* Shift Summary Card */}
        {activeShift && (
            <div className="fixed bottom-6 right-6 w-full max-w-sm">
                <Card className="shadow-lg">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">Current Shift Summary</CardTitle>
                        <CardDescription>Attendant: {activeShift.attendantName}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex justify-between items-center text-sm">
                            <span>Total Dispensed:</span>
                            <div className="text-right">
                                <p className="font-mono font-semibold">{activeShift.totalLiters.toLocaleString()} L</p>
                                <p className="font-mono font-semibold text-primary">₦{activeShift.totalAmount.toLocaleString()}</p>
                            </div>
                        </div>
                        <div className="flex justify-between items-center text-sm mt-2">
                            <span>Transactions:</span>
                            <span className="font-mono font-semibold">{activeShift.totalTransactions}</span>
                        </div>
                        <div className="mt-3">
                            <Label className="text-xs">Shift Progress (75%)</Label>
                            <Progress value={75} className="h-2 mt-1"/>
                        </div>
                    </CardContent>
                </Card>
            </div>
        )}
      </div>
    </div>
  );
}
