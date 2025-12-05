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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, PlayCircle, StopCircle } from "lucide-react";

export default function ShiftManagementPage() {
  const [isShiftActive, setIsShiftActive] = useState(false);
  const [shiftStartTime, setShiftStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState("00:00:00");

  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    if (isShiftActive && shiftStartTime) {
      intervalId = setInterval(() => {
        const now = new Date();
        const diff = now.getTime() - shiftStartTime.getTime();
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
  }, [isShiftActive, shiftStartTime]);

  const handleStartShift = () => {
    // This will eventually open the Start Shift Modal
    setIsShiftActive(true);
    setShiftStartTime(new Date());
  };

  const handleEndShift = () => {
    // This will eventually open the End Shift Modal
    setIsShiftActive(false);
    setShiftStartTime(null);
    setElapsedTime("00:00:00");
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold md:text-3xl">Shift Management</h1>

      <Card>
        <CardHeader>
          <CardTitle>Shift Control Panel</CardTitle>
          <CardDescription>
            Start, end, and manage attendant shifts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border rounded-lg">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src="https://i.pravatar.cc/150?u=attendant1" />
                <AvatarFallback>AD</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">Adeleke Adekunle</p>
                <p className="text-sm text-muted-foreground">Pump Attendant</p>
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                {isShiftActive ? "Elapsed Time" : "Current Status"}
              </p>
              <div className="flex items-center gap-2 text-2xl font-bold">
                <Clock className="h-6 w-6" />
                <span>{isShiftActive ? elapsedTime : "No Active Shift"}</span>
              </div>
            </div>
            {isShiftActive ? (
              <Button
                size="lg"
                variant="destructive"
                onClick={handleEndShift}
                className="w-full sm:w-auto"
              >
                <StopCircle className="mr-2 h-5 w-5" />
                End Shift
              </Button>
            ) : (
              <Button
                size="lg"
                onClick={handleStartShift}
                className="w-full sm:w-auto"
              >
                <PlayCircle className="mr-2 h-5 w-5" />
                Start Shift
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
      
      {/* Shift History and Analytics will be added here */}

    </div>
  );
}
