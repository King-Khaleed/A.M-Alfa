
'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DollarSign, TrendingUp, Loader2 } from "lucide-react";
import { useInventory } from '@/hooks/use-storage';
import { useToast } from '@/hooks/use-toast';
import { authService } from '@/lib/auth';


export default function PricingPage() {
  const { inventory, updatePrice, refreshInventory } = useInventory();
  const { toast } = useToast();
  const currentUser = authService.getCurrentUser();
  const [newPrice, setNewPrice] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdatePrice = () => {
    if (!currentUser || currentUser.role !== 'admin') {
      toast({
        title: 'Permission Denied',
        description: 'Only administrators can update fuel prices.',
        variant: 'destructive',
      });
      return;
    }

    const price = parseFloat(newPrice);
    if (isNaN(price) || price <= 0) {
      toast({
        title: 'Invalid Price',
        description: 'Please enter a valid positive number for the price.',
        variant: 'destructive',
      });
      return;
    }

    setIsUpdating(true);
    try {
      updatePrice(price);
      toast({
        title: 'Price Updated',
        description: `Fuel price has been successfully updated to ₦${price.toFixed(2)} per liter.`,
      });
      setNewPrice('');
      refreshInventory(); // Ensure the UI reflects the change immediately
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred';
      toast({
        title: 'Update Failed',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsUpdating(false);
    }
  };


  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold md:text-3xl">Fuel Price Management</h1>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Current Price</CardTitle>
          <CardDescription>
            Live selling price for PMS (Petrol).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 p-6 border rounded-lg bg-muted/20">
              <DollarSign className="h-10 w-10 text-muted-foreground" />
              <div>
                <Label>PMS (Petrol)</Label>
                <div className="text-4xl font-bold">
                    {inventory ? `₦${inventory.pricePerLiter.toFixed(2)}` : <Loader2 className="h-8 w-8 animate-spin" />}
                </div>
                <p className="text-xs text-muted-foreground">per liter</p>
              </div>
          </div>
        </CardContent>
      </Card>

      {currentUser?.role === 'admin' && (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Update Fuel Price
                </CardTitle>
                <CardDescription>
                    Set a new selling price per liter. This change will apply to all future transactions.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="max-w-sm space-y-2">
                    <Label htmlFor="newPrice">New Price per Liter (₦)</Label>
                    <div className="flex gap-2">
                         <Input
                            id="newPrice"
                            type="number"
                            min="0"
                            step="0.01"
                            value={newPrice}
                            onChange={(e) => setNewPrice(e.target.value)}
                            placeholder={`Current: ₦${inventory?.pricePerLiter.toFixed(2)}`}
                            />
                        <Button 
                            onClick={handleUpdatePrice} 
                            disabled={isUpdating || !newPrice}
                        >
                            {isUpdating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Update Price'}
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
