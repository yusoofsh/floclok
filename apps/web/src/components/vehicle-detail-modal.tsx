"use client";

import { Calendar, Car, Fuel, MapPin, Settings, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { VehicleFormData } from "@/lib/validations";

type VehicleDetailModalProps = {
  isOpen: boolean;
  onClose: () => void;
  vehicle: VehicleFormData & { id: string };
  onEdit: () => void;
  onDelete: () => void;
};

export function VehicleDetailModal({
  isOpen,
  onClose,
  vehicle,
  onEdit,
  onDelete,
}: VehicleDetailModalProps) {
  return (
    <Dialog onOpenChange={onClose} open={isOpen}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Car className="h-5 w-5" />
            {vehicle.brand} {vehicle.model} ({vehicle.licensePlate})
          </DialogTitle>
          <DialogDescription>
            Vehicle details and status information
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">License Plate</span>
                <Badge variant="outline">{vehicle.licensePlate}</Badge>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Type</span>
                <Badge
                  variant={
                    vehicle.type === "personnel" ? "default" : "secondary"
                  }
                >
                  <Users className="mr-1 h-3 w-3" />
                  {vehicle.type === "personnel" ? "Personnel" : "Goods"}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Brand & Model</span>
                <span className="text-sm">
                  {vehicle.brand} {vehicle.model}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Year</span>
                <span className="text-sm">{vehicle.year}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Capacity</span>
                <span className="text-sm">{vehicle.capacity} persons</span>
              </div>
            </CardContent>
          </Card>

          {/* Ownership & Location */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Ownership & Location</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Ownership</span>
                <Badge
                  variant={
                    vehicle.ownership === "owned" ? "default" : "outline"
                  }
                >
                  {vehicle.ownership === "owned" ? "Company Owned" : "Rented"}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Region</span>
                <span className="flex items-center text-sm">
                  <MapPin className="mr-1 h-3 w-3" />
                  {vehicle.region}
                </span>
              </div>

              {vehicle.rentalCompany && (
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm">Rental Company</span>
                  <span className="text-sm">{vehicle.rentalCompany}</span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Current Mileage</span>
                <span className="text-sm">
                  {vehicle.currentMileage.toLocaleString()} km
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Technical Specifications */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Technical Specifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Fuel Type</span>
                <span className="flex items-center text-sm">
                  <Fuel className="mr-1 h-3 w-3" />
                  {vehicle.fuelType === "gasoline" ? "Gasoline" : "Diesel"}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Fuel Consumption</span>
                <span className="text-sm">
                  {vehicle.fuelConsumptionRate} L/100km
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Status</span>
                <Badge
                  className="bg-green-100 text-green-800"
                  variant="default"
                >
                  Available
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Documentation */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Documentation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Registration Expiry</span>
                <span className="flex items-center text-sm">
                  <Calendar className="mr-1 h-3 w-3" />
                  {vehicle.registrationExpiry.toLocaleDateString()}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Insurance Expiry</span>
                <span className="flex items-center text-sm">
                  <Calendar className="mr-1 h-3 w-3" />
                  {vehicle.insuranceExpiry.toLocaleDateString()}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Last Service</span>
                <span className="text-muted-foreground text-sm">
                  Not recorded
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">Next Service Due</span>
                <span className="text-muted-foreground text-sm">
                  Not scheduled
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4 pt-6">
          <Button onClick={onClose} variant="outline">
            Close
          </Button>

          <Button onClick={onEdit} variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Edit Vehicle
          </Button>

          <Button onClick={onDelete} variant="destructive">
            Delete Vehicle
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
