
"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, PlayCircle, StopCircle, Loader2 } from "lucide-react";
import { useShifts } from "@/hooks/use-storage";
import { authService } from "@/lib/auth";
import { storage } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";

export default function ShiftManagementPage() {
  const { toast } = useToast();
  const { shifts, activeShift, startShift, endShift, refreshShifts } = useShifts();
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
       toast({ variant: 'destructive', title: 'Failed to start shift.'});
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
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border rounded-lg">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src={`https://i.pravatar.cc/150?u=${activeShift?.attendantId || currentUser?.id}`} />
                <AvatarFallback>{activeShift?.attendantName.charAt(0) || currentUser?.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{activeShift ? activeShift.attendantName : (currentUser?.name || 'No User')}</p>
                <p className="text-sm text-muted-foreground">{activeShift ? 'Pump Attendant (Active)' : (currentUser?.role === 'admin' ? 'Admin' : 'Pump Attendant')}</p>
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                {activeShift ? "Elapsed Time" : "Current Status"}
              </p>
              <div className="flex items-center gap-2 text-2xl font-bold">
                <Clock className="h-6 w-6" />
                <span>{activeShift ? elapsedTime : "No Active Shift"}</span>
              </div>
            </div>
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
        </CardContent>
      </Card>
      
       {/* Shift History and Analytics will be added here */}
      <Card>
        <CardHeader>
          <CardTitle>Shift History</CardTitle>
          <CardDescription>Review of recent shifts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {shifts.slice(0, 10).map(shift => (
              <div key={shift.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{shift.attendantName}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(shift.startTime).toLocaleString()}
                    </p>
                  </div>
                   <div className="text-center">
                     <p className="font-medium">{shift.status}</p>
                   </div>
                  <div className="text-right">
                    <p className="font-medium">₦{shift.totalAmount.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">{shift.totalLiters.toFixed(2)}L</p>
                  </div>
                </div>
              </div>
            ))}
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

    