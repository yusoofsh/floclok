import { z } from "zod";

// Constants for validation
const MAX_LICENSE_PLATE_LENGTH = 20;
const MAX_BRAND_LENGTH = 50;
const MAX_MODEL_LENGTH = 50;
const MIN_VEHICLE_YEAR = 1990;
const MAX_VEHICLE_CAPACITY = 100;
const MAX_REGION_LENGTH = 100;
const MAX_RENTAL_COMPANY_LENGTH = 100;
const MAX_MILEAGE = 1_000_000;
const MAX_FUEL_CONSUMPTION = 50;

// Default values for forms
export const DEFAULT_VEHICLE_CAPACITY = 5;
export const DEFAULT_FUEL_CONSUMPTION = 8;

// Vehicle form validation schema
export const vehicleFormSchema = z.object({
  licensePlate: z
    .string()
    .min(1, "License plate is required")
    .max(
      MAX_LICENSE_PLATE_LENGTH,
      "License plate must be 20 characters or less"
    )
    .regex(
      /^[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{0,3}$/u,
      "License plate must follow Indonesian format (e.g., AB 1234 CD)"
    ),

  type: z.enum(["personnel", "goods"], {
    message: "Vehicle type is required",
  }),

  ownership: z.enum(["owned", "rented"], {
    message: "Ownership type is required",
  }),

  brand: z
    .string()
    .min(1, "Brand is required")
    .max(MAX_BRAND_LENGTH, "Brand must be 50 characters or less"),

  model: z
    .string()
    .min(1, "Model is required")
    .max(MAX_MODEL_LENGTH, "Model must be 50 characters or less"),

  year: z
    .number({
      message: "Year is required and must be a number",
    })
    .int("Year must be a whole number")
    .min(MIN_VEHICLE_YEAR, "Year must be 1990 or later")
    .max(new Date().getFullYear() + 1, "Year cannot be more than next year"),

  capacity: z
    .number({
      message: "Capacity is required and must be a number",
    })
    .int("Capacity must be a whole number")
    .min(1, "Capacity must be at least 1")
    .max(MAX_VEHICLE_CAPACITY, "Capacity cannot exceed 100"),

  fuelType: z.enum(["gasoline", "diesel"], {
    message: "Fuel type is required",
  }),

  region: z
    .string()
    .min(1, "Region is required")
    .max(MAX_REGION_LENGTH, "Region must be 100 characters or less"),

  rentalCompany: z
    .string()
    .max(
      MAX_RENTAL_COMPANY_LENGTH,
      "Rental company name must be 100 characters or less"
    )
    .optional(),

  registrationExpiry: z
    .date({
      message: "Registration expiry date is required",
    })
    .min(new Date(), "Registration expiry cannot be in the past"),

  insuranceExpiry: z
    .date({
      message: "Insurance expiry date is required",
    })
    .min(new Date(), "Insurance expiry cannot be in the past"),

  currentMileage: z
    .number({
      message: "Current mileage is required and must be a number",
    })
    .min(0, "Mileage cannot be negative")
    .max(MAX_MILEAGE, "Mileage seems unrealistic"),

  fuelConsumptionRate: z
    .number({
      message: "Fuel consumption rate is required and must be a number",
    })
    .min(1, "Fuel consumption rate must be at least 1 L/100km")
    .max(
      MAX_FUEL_CONSUMPTION,
      "Fuel consumption rate cannot exceed 50 L/100km"
    ),
});

export type VehicleFormData = z.infer<typeof vehicleFormSchema>;

// Vehicle search and filter schemas
export const vehicleSearchSchema = z.object({
  search: z.string().optional(),
  type: z.enum(["personnel", "goods"]).optional(),
  ownership: z.enum(["owned", "rented"]).optional(),
  status: z.enum(["available", "in_use", "maintenance", "retired"]).optional(),
  region: z.string().optional(),
  fuelType: z.enum(["gasoline", "diesel"]).optional(),
});

export type VehicleSearchData = z.infer<typeof vehicleSearchSchema>;
