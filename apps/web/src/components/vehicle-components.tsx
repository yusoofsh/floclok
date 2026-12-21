"use client";

import { Car, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { VehicleFormData } from "@/lib/validations";
import {
  DEFAULT_FUEL_CONSUMPTION,
  DEFAULT_VEHICLE_CAPACITY,
} from "@/lib/validations";

interface VehicleListProps {
  onCreateVehicle: () => void;
}

export function VehicleList({ onCreateVehicle }: VehicleListProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Vehicles</h1>
          <p className="text-muted-foreground">
            Manage your company vehicle fleet
          </p>
        </div>
        <Button onClick={onCreateVehicle}>
          <Car className="mr-2 h-4 w-4" />
          Add Vehicle
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Vehicle Fleet</CardTitle>
          <CardDescription>
            Currently no vehicles in the system. Click "Add Vehicle" to get
            started.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Car className="text-muted-foreground mb-4 h-12 w-12" />
            <h3 className="mb-2 text-lg font-medium">No vehicles found</h3>
            <p className="text-muted-foreground mb-4 text-sm">
              Add your first vehicle to start managing your fleet.
            </p>
            <Button onClick={onCreateVehicle}>Add Vehicle</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface SimpleVehicleFormProps {
  isLoading?: boolean;
  onCancel?: () => void;
  onSubmit: (data: VehicleFormData) => Promise<void>;
  submitLabel?: string;
}

export function SimpleVehicleForm({
  onSubmit,
  onCancel,
  isLoading = false,
  submitLabel = "Create Vehicle",
}: SimpleVehicleFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<VehicleFormData>({
    licensePlate: "",
    type: "personnel",
    ownership: "owned",
    brand: "",
    model: "",
    year: new Date().getFullYear(),
    capacity: DEFAULT_VEHICLE_CAPACITY,
    fuelType: "gasoline",
    region: "",
    rentalCompany: "",
    registrationExpiry: new Date(),
    insuranceExpiry: new Date(),
    currentMileage: 0,
    fuelConsumptionRate: DEFAULT_FUEL_CONSUMPTION,
  });

  const handleInputChange = (
    field: keyof VehicleFormData,
    value: string | number | Date
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="mx-auto w-full max-w-4xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Car className="h-5 w-5" />
          {submitLabel}
        </CardTitle>
        <CardDescription>
          Fill in the vehicle details below. All fields marked with * are
          required.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Basic Information</h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="licensePlate">License Plate *</Label>
                <Input
                  className="mt-1"
                  id="licensePlate"
                  name="licensePlate"
                  onChange={(e) =>
                    handleInputChange(
                      "licensePlate",
                      e.target.value.toUpperCase()
                    )
                  }
                  placeholder="ABC-123"
                  required
                  value={formData.licensePlate}
                />
              </div>

              <div>
                <Label htmlFor="type">Vehicle Type *</Label>
                <Select
                  className="mt-1"
                  id="type"
                  name="type"
                  onChange={(e) =>
                    handleInputChange(
                      "type",
                      e.target.value as "personnel" | "goods"
                    )
                  }
                  required
                  value={formData.type}
                >
                  <option value="personnel">Personnel Transport</option>
                  <option value="goods">Goods Transport</option>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <Label htmlFor="brand">Brand *</Label>
                <Input
                  className="mt-1"
                  id="brand"
                  name="brand"
                  onChange={(e) => handleInputChange("brand", e.target.value)}
                  placeholder="Toyota"
                  required
                  value={formData.brand}
                />
              </div>

              <div>
                <Label htmlFor="model">Model *</Label>
                <Input
                  className="mt-1"
                  id="model"
                  name="model"
                  onChange={(e) => handleInputChange("model", e.target.value)}
                  placeholder="Camry"
                  required
                  value={formData.model}
                />
              </div>

              <div>
                <Label htmlFor="year">Year *</Label>
                <Input
                  className="mt-1"
                  id="year"
                  name="year"
                  onChange={(e) =>
                    handleInputChange("year", Number(e.target.value))
                  }
                  placeholder="2024"
                  required
                  type="number"
                  value={formData.year}
                />
              </div>
            </div>
          </div>

          {/* Ownership & Location */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Ownership & Location</h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="ownership">Ownership Type *</Label>
                <Select
                  className="mt-1"
                  id="ownership"
                  name="ownership"
                  onChange={(e) =>
                    handleInputChange(
                      "ownership",
                      e.target.value as "owned" | "rented"
                    )
                  }
                  required
                  value={formData.ownership}
                >
                  <option value="owned">Company Owned</option>
                  <option value="rented">Rented</option>
                </Select>
              </div>

              <div>
                <Label htmlFor="region">Region *</Label>
                <Input
                  className="mt-1"
                  id="region"
                  name="region"
                  onChange={(e) => handleInputChange("region", e.target.value)}
                  placeholder="Head Office"
                  required
                  value={formData.region}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="rentalCompany">Rental Company (if rented)</Label>
              <Input
                className="mt-1"
                id="rentalCompany"
                name="rentalCompany"
                onChange={(e) =>
                  handleInputChange("rentalCompany", e.target.value)
                }
                placeholder="Rental Company Name"
                value={formData.rentalCompany || ""}
              />
            </div>
          </div>

          {/* Technical Specifications */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Technical Specifications</h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <Label htmlFor="capacity">Capacity *</Label>
                <Input
                  className="mt-1"
                  id="capacity"
                  name="capacity"
                  onChange={(e) =>
                    handleInputChange("capacity", Number(e.target.value))
                  }
                  placeholder="5"
                  required
                  type="number"
                  value={formData.capacity}
                />
              </div>

              <div>
                <Label htmlFor="fuelType">Fuel Type *</Label>
                <Select
                  className="mt-1"
                  id="fuelType"
                  name="fuelType"
                  onChange={(e) =>
                    handleInputChange(
                      "fuelType",
                      e.target.value as "gasoline" | "diesel"
                    )
                  }
                  required
                  value={formData.fuelType}
                >
                  <option value="gasoline">Gasoline</option>
                  <option value="diesel">Diesel</option>
                </Select>
              </div>

              <div>
                <Label htmlFor="fuelConsumptionRate">
                  Fuel Consumption (L/100km) *
                </Label>
                <Input
                  className="mt-1"
                  id="fuelConsumptionRate"
                  name="fuelConsumptionRate"
                  onChange={(e) =>
                    handleInputChange(
                      "fuelConsumptionRate",
                      Number(e.target.value)
                    )
                  }
                  placeholder="8.5"
                  required
                  step="0.1"
                  type="number"
                  value={formData.fuelConsumptionRate}
                />
              </div>
            </div>
          </div>

          {/* Documentation */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Documentation & Status</h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <Label htmlFor="currentMileage">Current Mileage (km) *</Label>
                <Input
                  className="mt-1"
                  id="currentMileage"
                  name="currentMileage"
                  onChange={(e) =>
                    handleInputChange("currentMileage", Number(e.target.value))
                  }
                  placeholder="50000"
                  required
                  type="number"
                  value={formData.currentMileage}
                />
              </div>

              <div>
                <Label htmlFor="registrationExpiry">
                  Registration Expiry *
                </Label>
                <Input
                  className="mt-1"
                  id="registrationExpiry"
                  name="registrationExpiry"
                  onChange={(e) =>
                    handleInputChange(
                      "registrationExpiry",
                      new Date(e.target.value)
                    )
                  }
                  required
                  type="date"
                  value={
                    formData.registrationExpiry.toISOString().split("T")[0]
                  }
                />
              </div>

              <div>
                <Label htmlFor="insuranceExpiry">Insurance Expiry *</Label>
                <Input
                  className="mt-1"
                  id="insuranceExpiry"
                  name="insuranceExpiry"
                  onChange={(e) =>
                    handleInputChange(
                      "insuranceExpiry",
                      new Date(e.target.value)
                    )
                  }
                  required
                  type="date"
                  value={formData.insuranceExpiry.toISOString().split("T")[0]}
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 pt-6">
            {onCancel ? (
              <Button
                disabled={isSubmitting || isLoading}
                onClick={onCancel}
                type="button"
                variant="outline"
              >
                Cancel
              </Button>
            ) : null}

            <Button
              className="min-w-[120px]"
              disabled={isSubmitting || isLoading}
              type="submit"
            >
              {isSubmitting || isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                submitLabel
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
