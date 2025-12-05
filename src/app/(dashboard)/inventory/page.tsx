
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { useInventory, useAlerts } from '@/hooks/use-storage';
import { authService } from '@/lib/auth';
import { useToast } from "@/hooks/use-toast";
import { AlertCircle, Fuel, TrendingUp, Package } from 'lucide-react';

export default function InventoryPage() {
  const { inventory, updatePrice, refreshInventory } = useInventory();
  const { addAlert } = useAlerts();
  const currentUser = authService.getCurrentUser();
  const { toast } = useToast();
  
  const [newPrice, setNewPrice] = useState('');
  const [thresholdWarning, setThresholdWarning] = useState('');
  const [thresholdCritical, setThresholdCritical] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (inventory) {
      setThresholdWarning(inventory.threshold.warning.toString());
      setThresholdCritical(inventory.threshold.critical.toString());
    }
  }, [inventory]);

  const handleUpdatePrice = async () => {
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
        description: 'Please enter a valid positive number for price.',
        variant: 'destructive',
      });
      return;
    }

    setIsUpdating(true);
    try {
      updatePrice(price);
      toast({
        title: 'Price Updated',
        description: `Fuel price has been updated to ₦${price.toFixed(2)} per liter.`,
      });
      setNewPrice('');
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

  const handleUpdateThresholds = () => {
    const warning = parseInt(thresholdWarning);
    const critical = parseInt(thresholdCritical);
    
    if (isNaN(warning) || isNaN(critical) || warning <= critical) {
      toast({
        title: 'Invalid Thresholds',
        description: 'Warning threshold must be greater than critical threshold.',
        variant: 'destructive',
      });
      return;
    }

    // Update thresholds in localStorage
    if (inventory) {
        const updated = { ...inventory, threshold: { warning, critical } };
        localStorage.setItem('fsms_inventory', JSON.stringify(updated));
        refreshInventory();
        
        toast({
          title: 'Thresholds Updated',
          description: `Alert thresholds updated: Warning at ${warning}L, Critical at ${critical}L.`,
        });
    }
  };

  if (!inventory) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Loading inventory data...</p>
      </div>
    );
  }

  const stockPercentage = (inventory.currentStock / 20000) * 100; // Assuming max capacity 20,000L
  const isLowStock = inventory.currentStock <= inventory.threshold.critical;
  const isWarningStock = inventory.currentStock > inventory.threshold.critical && inventory.currentStock <= inventory.threshold.warning;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Inventory Management</h1>
          <p className="text-muted-foreground">Monitor and manage fuel stock levels</p>
        </div>
      </div>

      {/* Current Stock Overview */}
      <Card className={isLowStock ? 'border-destructive' : isWarningStock ? 'border-yellow-500' : ''}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Fuel className="h-5 w-5" />
            Current Fuel Stock
          </CardTitle>
          <CardDescription>
            {isLowStock ? 'CRITICAL: Immediate restock required' : 
             isWarningStock ? 'Warning: Stock below threshold' : 
             'Stock levels are healthy'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Current Stock (Liters)</Label>
              <div className="text-4xl font-bold">
                {inventory.currentStock.toLocaleString()} L
              </div>
              <p className="text-sm text-muted-foreground">
                Last updated: {new Date(inventory.lastUpdated).toLocaleDateString()}
              </p>
            </div>
            
            <div className="space-y-2">
              <Label>Monetary Value</Label>
              <div className="text-4xl font-bold">
                ₦{(inventory.currentStock * inventory.pricePerLiter).toLocaleString(undefined, {minimumFractionDigits: 2})}
              </div>
              <p className="text-sm text-muted-foreground">
                @ ₦{inventory.pricePerLiter.toFixed(2)}/L
              </p>
            </div>
            
            <div className="space-y-2">
              <Label>Stock Level</Label>
              <div className="space-y-2">
                <Progress 
                  value={stockPercentage} 
                  className={isLowStock ? '[&>div]:bg-destructive' : isWarningStock ? '[&>div]:bg-yellow-500' : ''}
                />
                <p className="text-sm text-muted-foreground">
                  {stockPercentage.toFixed(1)}% of estimated capacity
                </p>
              </div>
            </div>
          </div>
          
          <Separator />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Alert Thresholds</Label>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Critical:</span>
                  <span className="text-sm font-medium text-destructive">
                    {inventory.threshold.critical.toLocaleString()} L
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Warning:</span>
                  <span className="text-sm font-medium text-yellow-600">
                    {inventory.threshold.warning.toLocaleString()} L
                  </span>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Price Information</Label>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Current Price:</span>
                  <span className="text-sm font-medium">
                    ₦{inventory.pricePerLiter.toFixed(2)}/L
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Last Updated By:</span>
                  <span className="text-sm text-muted-foreground">
                    {inventory.lastUpdatedBy}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Admin Controls */}
      {currentUser?.role === 'admin' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Price Update Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Update Fuel Price
              </CardTitle>
              <CardDescription>
                Change the selling price per liter
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newPrice">New Price per Liter (₦)</Label>
                <Input
                  id="newPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder={`Current: ₦${inventory.pricePerLiter.toFixed(2)}`}
                />
              </div>
              <Button 
                onClick={handleUpdatePrice} 
                disabled={isUpdating || !newPrice}
                className="w-full"
              >
                {isUpdating ? 'Updating...' : 'Update Price'}
              </Button>
            </CardContent>
          </Card>

          {/* Threshold Settings Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Alert Thresholds
              </CardTitle>
              <CardDescription>
                Set stock levels for alerts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="warningThreshold">Warning Threshold (Liters)</Label>
                <Input
                  id="warningThreshold"
                  type="number"
                  min="0"
                  value={thresholdWarning}
                  onChange={(e) => setThresholdWarning(e.target.value)}
                  placeholder="5000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="criticalThreshold">Critical Threshold (Liters)</Label>
                <Input
                  id="criticalThreshold"
                  type="number"
                  min="0"
                  value={thresholdCritical}
                  onChange={(e) => setThresholdCritical(e.target.value)}
                  placeholder="2000"
                />
              </div>
              <Button 
                onClick={handleUpdateThresholds} 
                className="w-full"
                disabled={!thresholdWarning || !thresholdCritical}
              >
                Update Thresholds
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Stock History/Projections */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Stock Projections
          </CardTitle>
          <CardDescription>
            Estimated stock levels based on recent consumption
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground">Daily Average</p>
                <p className="text-2xl font-bold">1,240 L</p>
                <p className="text-xs text-muted-foreground">Last 7 days</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground">Days Until Warning</p>
                <p className="text-2xl font-bold">
                  {Math.floor((inventory.currentStock - inventory.threshold.warning) / 1240) || 0}
                </p>
                <p className="text-xs text-muted-foreground">At current rate</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground">Days Until Critical</p>
                <p className="text-2xl font-bold">
                  {Math.floor((inventory.currentStock - inventory.threshold.critical) / 1240) || 0}
                </p>
                <p className="text-xs text-muted-foreground">At current rate</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground">Recommended Order</p>
                <p className="text-2xl font-bold">15,000 L</p>
                <p className="text-xs text-muted-foreground">To reach optimal</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

    