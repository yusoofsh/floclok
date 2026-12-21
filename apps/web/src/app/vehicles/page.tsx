"use client";

import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  SimpleVehicleForm,
  VehicleList,
} from "@/components/vehicle-components";
import type { VehicleFormData } from "@/lib/validations";
import { vehicleFormSchema } from "@/lib/validations";

const MOCK_DELAY_MS = 1000;

export default function VehiclesPage() {
  const [showForm, setShowForm] = useState(false);

  const handleCreateVehicle = () => {
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
  };

  const handleSubmitVehicle = async (data: VehicleFormData) => {
    // Validate the data
    vehicleFormSchema.parse(data);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));

    // Reset form and show success
    setShowForm(false);

    // TODO: Show success toast notification
    // TODO: Refresh vehicle list
  };

  if (showForm) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button onClick={handleCancelForm} size="sm" variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Vehicles
          </Button>
        </div>

        <SimpleVehicleForm
          onCancel={handleCancelForm}
          onSubmit={handleSubmitVehicle}
          submitLabel="Create Vehicle"
        />
      </div>
    );
  }

  return <VehicleList onCreateVehicle={handleCreateVehicle} />;
}
