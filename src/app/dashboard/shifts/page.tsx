
"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, PlayCircle, StopCircle, Loader2 } from "lucide-react";
import { useShifts, useTransactions } from "@/hooks/use-storage";
import { authService } from "@/lib/auth";
import { storage } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow, formatDistanceStrict } from "date-fns";

export default function ShiftManagementPage() {
  const { toast } = useToast();
  const { shifts, activeShift, startShift, endShift } = useShifts();
  const { transactions } = useTransactions();
  const currentUser = authService.getCurrentUser();
  const inventory = storage.getInventory();

  const [isStartingShift, setIsStartingShift] = useState(false);
  const [isEndingShift, setIsEndingShift] = useState(false);
  const [startMeterReading, setStartMeterReading] = useState("");
  const [endMeterReading, setEndMeterReading] = useState("");
  const [cashOnHand, setCashOnHand] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const [elapsedTime, setElapsedTime] = useState("00:00:00");

  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    if (activeShift) {
      intervalId = setInterval(() => {
        const now = new Date();
        const diff = now.getTime() - new Date(activeShift.startTime).getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff / (1000 * 60)) % 60);
        const seconds = Math.floor((diff / 1000) % 60);
        setElapsedTime(
          `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
            2,
            "0"
          )}:${String(seconds).padStart(2, "0")}`
        );
      }, 1000);
    }
    return () => clearInterval(intervalId);
  }, [activeShift]);
  
  const activeShiftTransactions = React.useMemo(() => {
    if (!activeShift) return [];
    return transactions.filter(tx => tx.shiftId === activeShift.id);
  }, [transactions, activeShift]);
  
  const activeShiftTotals = React.useMemo(() => {
    const totalLiters = activeShiftTransactions.reduce((sum, tx) => sum + tx.liters, 0);
    const totalAmount = activeShiftTransactions.reduce((sum, tx) => sum + tx.totalAmount, 0);
    return {
        totalLiters,
        totalAmount,
        totalTransactions: activeShiftTransactions.length,
    }
  }, [activeShiftTransactions]);


  const handleStartShift = () => {
    if (!currentUser) return;
    if (!startMeterReading) {
        toast({ variant: 'destructive', title: 'Meter reading is required.'});
        return;
    }
    
    setIsLoading(true);

    const newShift = startShift({
      attendantId: currentUser.id,
      attendantName: currentUser.name,
      startTime: new Date().toISOString(),
      startMeterReading: parseInt(startMeterReading),
      startingStock: inventory?.currentStock || 0,
      equipmentChecklist: {
        pump1: true,
        pump2: true,
        posMachine: true,
        safetyEquipment: true,
      },
    });

    if (newShift) {
      toast({ title: 'Shift started successfully' });
      setIsStartingShift(false);
      setStartMeterReading("");
    } else {
       toast({ variant: 'destructive', title: 'Failed to start shift. An active shift may already be in progress.'});
    }
    setIsLoading(false);
  };

  const handleEndShift = () => {
    if (!activeShift || !currentUser) return;
     if (!endMeterReading || !cashOnHand) {
        toast({ variant: 'destructive', title: 'All fields are required.'});
        return;
    }
    
    setIsLoading(true);

    const endedShift = endShift(activeShift.id, {
      endTime: new Date().toISOString(),
      endMeterReading: parseInt(endMeterReading),
      cashOnHand: parseFloat(cashOnHand),
    });

    if (endedShift) {
      toast({ title: 'Shift ended successfully' });
      setIsEndingShift(false);
      setEndMeterReading("");
      setCashOnHand("");
    } else {
       toast({ variant: 'destructive', title: 'Failed to end shift.'});
    }
    setIsLoading(false);
  };

  const userCanStartShift = currentUser && (currentUser.role === 'admin' || (currentUser.role === 'attendant' && !activeShift));
  
  const getShiftDuration = (shift: any) => {
    if (!shift.endTime) return 'Ongoing';
    return formatDistanceStrict(new Date(shift.endTime), new Date(shift.startTime));
  }
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold md:text-3xl">Shift Management</h1>

      <Card>
        <CardHeader>
          <CardTitle>Shift Control Panel</CardTitle>
          <CardDescription>
            {activeShift ? `Shift in progress for ${activeShift.attendantName}` : 'No shift is currently active.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-lg">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src={`https://i.pravatar.cc/150?u=${activeShift?.attendantId || currentUser?.id}`} />
                <AvatarFallback>{activeShift?.attendantName.charAt(0) || currentUser?.name.charAt(0) || 'U'}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{activeShift ? activeShift.attendantName : (currentUser?.name || 'No User')}</p>
                <p className="text-sm text-muted-foreground capitalize">{activeShift ? 'Pump Attendant (Active)' : (currentUser?.role || 'No Role')}</p>
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                {activeShift ? "Elapsed Time" : "Current Status"}
              </p>
              <div className="flex items-center justify-center gap-2 text-2xl font-bold">
                <Clock className="h-6 w-6" />
                <span>{activeShift ? elapsedTime : "No Active Shift"}</span>
              </div>
            </div>
            <div className="flex items-center justify-center">
                {activeShift && currentUser?.id === activeShift.attendantId ? (
                <Button
                    size="lg"
                    variant="destructive"
                    onClick={() => setIsEndingShift(true)}
                    className="w-full sm:w-auto"
                >
                    <StopCircle className="mr-2 h-5 w-5" />
                    End My Shift
                </Button>
                ) : (
                <Button
                    size="lg"
                    onClick={() => setIsStartingShift(true)}
                    className="w-full sm:w-auto"
                    disabled={!userCanStartShift}
                >
                    <PlayCircle className="mr-2 h-5 w-5" />
                    Start Shift
                </Button>
                )}
            </div>
          </div>
          {activeShift && (
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Total Volume</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{activeShiftTotals.totalLiters.toFixed(2)} L</div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">₦{activeShiftTotals.totalAmount.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Transactions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{activeShiftTotals.totalTransactions}</div>
                    </CardContent>
                </Card>
             </div>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Shift History</CardTitle>
          <CardDescription>Review of recent shifts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {shifts.length > 0 ? shifts.slice(0, 10).map(shift => (
              <div key={shift.id} className="border rounded-lg p-4">
                <div className="grid grid-cols-2 md:grid-cols-4 items-center gap-4">
                  <div>
                    <p className="font-medium">{shift.attendantName}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(shift.startTime).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-left md:text-center">
                     <p className="text-sm text-muted-foreground">Duration</p>
                     <p className="font-medium">
                        {getShiftDuration(shift)}
                     </p>
                  </div>
                   <div className="text-left md:text-center">
                     <p className="text-sm text-muted-foreground">Status</p>
                     <p className="font-medium capitalize">{shift.status}</p>
                   </div>
                  <div className="text-right">
                    <p className="font-medium">₦{shift.totalAmount.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">{shift.totalLiters.toFixed(2)}L</p>
                  </div>
                </div>
              </div>
            )) : (
                <div className="text-center py-10 text-muted-foreground">
                    No completed shifts yet.
                </div>
            )}
          </div>
        </CardContent>
      </Card>


      {/* Start Shift Modal */}
       {isStartingShift && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Start New Shift</CardTitle>
              <CardDescription>Confirm your details and starting meter reading.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="start-meter">Starting Meter Reading</Label>
                <Input
                  id="start-meter"
                  type="number"
                  value={startMeterReading}
                  onChange={(e) => setStartMeterReading(e.target.value)}
                  placeholder="Enter pump meter reading"
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleStartShift} disabled={isLoading} className="flex-1">
                   {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Confirm & Start
                </Button>
                <Button variant="outline" onClick={() => setIsStartingShift(false)} disabled={isLoading}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* End Shift Modal */}
       {isEndingShift && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>End Your Shift</CardTitle>
              <CardDescription>Enter final readings to complete your shift.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="end-meter">Ending Meter Reading</Label>
                <Input
                  id="end-meter"
                  type="number"
                  value={endMeterReading}
                  onChange={(e) => setEndMeterReading(e.target.value)}
                  placeholder="Enter final pump meter reading"
                />
              </div>
               <div>
                <Label htmlFor="cash-on-hand">Cash on Hand</Label>
                <Input
                  id="cash-on-hand"
                  type="number"
                  value={cashOnHand}
                  onChange={(e) => setCashOnHand(e.target.value)}
                  placeholder="Enter total cash amount"
                />
              </div>
              <div className="flex gap-2">
                <Button variant="destructive" onClick={handleEndShift} disabled={isLoading} className="flex-1">
                   {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Confirm & End Shift
                </Button>
                <Button variant="outline" onClick={() => setIsEndingShift(false)} disabled={isLoading}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

    </div>
  );
}
