"use client";

import { useForm } from "@tanstack/react-form";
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
  vehicleFormSchema,
} from "@/lib/validations";

interface VehicleFormProps {
  initialData?: Partial<VehicleFormData>;
  isLoading?: boolean;
  onCancel?: () => void;
  onSubmit: (data: VehicleFormData) => Promise<void>;
  submitLabel?: string;
}

function useVehicleForm(
  initialData: Partial<VehicleFormData> | undefined,
  handleSubmit: (data: VehicleFormData) => Promise<void>
) {
  return useForm({
    defaultValues: {
      licensePlate: initialData?.licensePlate || "",
      type: initialData?.type || "personnel",
      ownership: initialData?.ownership || "owned",
      brand: initialData?.brand || "",
      model: initialData?.model || "",
      year: initialData?.year || new Date().getFullYear(),
      capacity: initialData?.capacity || DEFAULT_VEHICLE_CAPACITY,
      fuelType: initialData?.fuelType || "gasoline",
      region: initialData?.region || "",
      rentalCompany: initialData?.rentalCompany || "",
      registrationExpiry: initialData?.registrationExpiry || new Date(),
      insuranceExpiry: initialData?.insuranceExpiry || new Date(),
      currentMileage: initialData?.currentMileage || 0,
      fuelConsumptionRate:
        initialData?.fuelConsumptionRate || DEFAULT_FUEL_CONSUMPTION,
    } as VehicleFormData,
    onSubmit: async ({ value }) => {
      await handleSubmit(value);
    },
  });
}

type VehicleFormApi = ReturnType<typeof useVehicleForm>;

// The wrapper and the error renderer only read `state.meta.errors`, so they
// stay decoupled from the form's generic parameters instead of restating them.
// Each entry is a Standard Schema issue (`{ message }`), or `undefined` while
// the field has not been validated yet.
interface FieldWithErrors {
  state: { meta: { errors: Array<{ message: string } | undefined> } };
}

interface FormFieldProps {
  children: React.ReactNode;
  field: FieldWithErrors;
}

const FormFieldError = ({ field }: { field: FieldWithErrors }) => {
  if (field.state.meta.errors.length === 0) {
    return null;
  }

  return (
    <p className="mt-1 text-sm text-red-600">
      {field.state.meta.errors[0]?.message}
    </p>
  );
};

const FormFieldWrapper = ({ field, children }: FormFieldProps) => (
  <div>
    {children}
    <FormFieldError field={field} />
  </div>
);

export function VehicleForm({
  onSubmit,
  onCancel,
  initialData,
  isLoading = false,
  submitLabel = "Create Vehicle",
}: VehicleFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useVehicleForm(initialData, async (value) => {
    setIsSubmitting(true);
    try {
      await onSubmit(value);
    } finally {
      setIsSubmitting(false);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    form.handleSubmit();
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
          <BasicInformationSection form={form} />
          <OwnershipLocationSection form={form} />
          <TechnicalSpecsSection form={form} />
          <DocumentationSection form={form} />

          <FormActions
            isLoading={isLoading}
            isSubmitting={isSubmitting}
            onCancel={onCancel}
            submitLabel={submitLabel}
          />
        </form>
      </CardContent>
    </Card>
  );
}

const BasicInformationSection = ({ form }: { form: VehicleFormApi }) => (
  <div className="space-y-4">
    <h3 className="text-lg font-medium">Basic Information</h3>

    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <form.Field
        name="licensePlate"
        validators={{ onChange: vehicleFormSchema.shape.licensePlate }}
      >
        {(field) => (
          <FormFieldWrapper field={field}>
            <Label htmlFor={field.name}>License Plate *</Label>
            <Input
              className="mt-1"
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value.toUpperCase())}
              placeholder="ABC-123"
              value={field.state.value}
            />
          </FormFieldWrapper>
        )}
      </form.Field>

      <form.Field
        name="type"
        validators={{ onChange: vehicleFormSchema.shape.type }}
      >
        {(field) => (
          <FormFieldWrapper field={field}>
            <Label htmlFor={field.name}>Vehicle Type *</Label>
            <Select
              className="mt-1"
              id={field.name}
              name={field.name}
              onChange={(e) =>
                field.handleChange(e.target.value as "personnel" | "goods")
              }
              value={field.state.value}
            >
              <option value="personnel">Personnel Transport</option>
              <option value="goods">Goods Transport</option>
            </Select>
          </FormFieldWrapper>
        )}
      </form.Field>
    </div>

    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <form.Field
        name="brand"
        validators={{ onChange: vehicleFormSchema.shape.brand }}
      >
        {(field) => (
          <FormFieldWrapper field={field}>
            <Label htmlFor={field.name}>Brand *</Label>
            <Input
              className="mt-1"
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Toyota"
              value={field.state.value}
            />
          </FormFieldWrapper>
        )}
      </form.Field>

      <form.Field
        name="model"
        validators={{ onChange: vehicleFormSchema.shape.model }}
      >
        {(field) => (
          <FormFieldWrapper field={field}>
            <Label htmlFor={field.name}>Model *</Label>
            <Input
              className="mt-1"
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Camry"
              value={field.state.value}
            />
          </FormFieldWrapper>
        )}
      </form.Field>

      <form.Field
        name="year"
        validators={{ onChange: vehicleFormSchema.shape.year }}
      >
        {(field) => (
          <FormFieldWrapper field={field}>
            <Label htmlFor={field.name}>Year *</Label>
            <Input
              className="mt-1"
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(Number(e.target.value))}
              placeholder="2024"
              type="number"
              value={field.state.value}
            />
          </FormFieldWrapper>
        )}
      </form.Field>
    </div>
  </div>
);

const OwnershipLocationSection = ({ form }: { form: VehicleFormApi }) => (
  <div className="space-y-4">
    <h3 className="text-lg font-medium">Ownership & Location</h3>

    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <form.Field
        name="ownership"
        validators={{ onChange: vehicleFormSchema.shape.ownership }}
      >
        {(field) => (
          <FormFieldWrapper field={field}>
            <Label htmlFor={field.name}>Ownership Type *</Label>
            <Select
              className="mt-1"
              id={field.name}
              name={field.name}
              onChange={(e) =>
                field.handleChange(e.target.value as "owned" | "rented")
              }
              value={field.state.value}
            >
              <option value="owned">Company Owned</option>
              <option value="rented">Rented</option>
            </Select>
          </FormFieldWrapper>
        )}
      </form.Field>

      <form.Field
        name="region"
        validators={{ onChange: vehicleFormSchema.shape.region }}
      >
        {(field) => (
          <FormFieldWrapper field={field}>
            <Label htmlFor={field.name}>Region *</Label>
            <Input
              className="mt-1"
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Head Office"
              value={field.state.value}
            />
          </FormFieldWrapper>
        )}
      </form.Field>
    </div>

    <form.Field
      name="rentalCompany"
      validators={{ onChange: vehicleFormSchema.shape.rentalCompany }}
    >
      {(field) => (
        <FormFieldWrapper field={field}>
          <Label htmlFor={field.name}>Rental Company (if rented)</Label>
          <Input
            className="mt-1"
            id={field.name}
            name={field.name}
            onBlur={field.handleBlur}
            onChange={(e) => field.handleChange(e.target.value)}
            placeholder="Rental Company Name"
            value={field.state.value || ""}
          />
        </FormFieldWrapper>
      )}
    </form.Field>
  </div>
);

const TechnicalSpecsSection = ({ form }: { form: VehicleFormApi }) => (
  <div className="space-y-4">
    <h3 className="text-lg font-medium">Technical Specifications</h3>

    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <form.Field
        name="capacity"
        validators={{ onChange: vehicleFormSchema.shape.capacity }}
      >
        {(field) => (
          <FormFieldWrapper field={field}>
            <Label htmlFor={field.name}>Capacity *</Label>
            <Input
              className="mt-1"
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(Number(e.target.value))}
              placeholder="5"
              type="number"
              value={field.state.value}
            />
          </FormFieldWrapper>
        )}
      </form.Field>

      <form.Field
        name="fuelType"
        validators={{ onChange: vehicleFormSchema.shape.fuelType }}
      >
        {(field) => (
          <FormFieldWrapper field={field}>
            <Label htmlFor={field.name}>Fuel Type *</Label>
            <Select
              className="mt-1"
              id={field.name}
              name={field.name}
              onChange={(e) =>
                field.handleChange(e.target.value as "gasoline" | "diesel")
              }
              value={field.state.value}
            >
              <option value="gasoline">Gasoline</option>
              <option value="diesel">Diesel</option>
            </Select>
          </FormFieldWrapper>
        )}
      </form.Field>

      <form.Field
        name="fuelConsumptionRate"
        validators={{ onChange: vehicleFormSchema.shape.fuelConsumptionRate }}
      >
        {(field) => (
          <FormFieldWrapper field={field}>
            <Label htmlFor={field.name}>Fuel Consumption (L/100km) *</Label>
            <Input
              className="mt-1"
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(Number(e.target.value))}
              placeholder="8.5"
              step="0.1"
              type="number"
              value={field.state.value}
            />
          </FormFieldWrapper>
        )}
      </form.Field>
    </div>
  </div>
);

const DocumentationSection = ({ form }: { form: VehicleFormApi }) => (
  <div className="space-y-4">
    <h3 className="text-lg font-medium">Documentation & Status</h3>

    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <form.Field
        name="currentMileage"
        validators={{ onChange: vehicleFormSchema.shape.currentMileage }}
      >
        {(field) => (
          <FormFieldWrapper field={field}>
            <Label htmlFor={field.name}>Current Mileage (km) *</Label>
            <Input
              className="mt-1"
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(Number(e.target.value))}
              placeholder="50000"
              type="number"
              value={field.state.value}
            />
          </FormFieldWrapper>
        )}
      </form.Field>

      <form.Field
        name="registrationExpiry"
        validators={{ onChange: vehicleFormSchema.shape.registrationExpiry }}
      >
        {(field) => (
          <FormFieldWrapper field={field}>
            <Label htmlFor={field.name}>Registration Expiry *</Label>
            <Input
              className="mt-1"
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(new Date(e.target.value))}
              type="date"
              value={
                field.state.value
                  ? field.state.value.toISOString().split("T")[0]
                  : ""
              }
            />
          </FormFieldWrapper>
        )}
      </form.Field>

      <form.Field
        name="insuranceExpiry"
        validators={{ onChange: vehicleFormSchema.shape.insuranceExpiry }}
      >
        {(field) => (
          <FormFieldWrapper field={field}>
            <Label htmlFor={field.name}>Insurance Expiry *</Label>
            <Input
              className="mt-1"
              id={field.name}
              name={field.name}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(new Date(e.target.value))}
              type="date"
              value={
                field.state.value
                  ? field.state.value.toISOString().split("T")[0]
                  : ""
              }
            />
          </FormFieldWrapper>
        )}
      </form.Field>
    </div>
  </div>
);

const FormActions = ({
  onCancel,
  isSubmitting,
  isLoading,
  submitLabel,
}: {
  onCancel?: () => void;
  isSubmitting: boolean;
  isLoading: boolean;
  submitLabel: string;
}) => (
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
);
