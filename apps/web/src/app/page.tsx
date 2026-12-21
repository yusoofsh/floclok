"use client";

import { AlertTriangle, Calendar, Car, CheckSquare } from "lucide-react";
import { MainLayout } from "@/components/layout";
import { Button } from "@/components/ui/button";

const mockUser = {
  name: "John Doe",
  email: "john.doe@company.com",
  role: "admin",
};

const dashboardStats = [
  {
    title: "Total Vehicles",
    value: "24",
    change: "+2 from last month",
    icon: Car,
    color: "text-blue-600",
  },
  {
    title: "Active Bookings",
    value: "12",
    change: "+5 from yesterday",
    icon: Calendar,
    color: "text-green-600",
  },
  {
    title: "Pending Approvals",
    value: "8",
    change: "3 urgent",
    icon: CheckSquare,
    color: "text-orange-600",
  },
  {
    title: "Maintenance Due",
    value: "3",
    change: "2 overdue",
    icon: AlertTriangle,
    color: "text-red-600",
  },
];

const recentBookings = [
  {
    id: "1",
    vehicle: "Toyota Camry (ABC-123)",
    requester: "Jane Smith",
    destination: "Head Office - Branch A",
    date: "Today, 2:00 PM",
    status: "approved",
  },
  {
    id: "2",
    vehicle: "Ford Transit (XYZ-789)",
    requester: "Mike Johnson",
    destination: "Mining Site 1",
    date: "Tomorrow, 9:00 AM",
    status: "pending",
  },
  {
    id: "3",
    vehicle: "Honda Civic (DEF-456)",
    requester: "Sarah Wilson",
    destination: "Regional Office",
    date: "Sep 16, 1:30 PM",
    status: "in_progress",
  },
];

function getStatusColor(status: string) {
  switch (status) {
    case "approved":
      return "bg-green-100 text-green-800";
    case "pending":
      return "bg-yellow-100 text-yellow-800";
    case "in_progress":
      return "bg-blue-100 text-blue-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

export default function Dashboard() {
  return (
    <MainLayout currentPath="/" user={mockUser}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's what's happening with your fleet.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {dashboardStats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                className="bg-card text-card-foreground rounded-lg border p-6 shadow-sm"
                key={stat.title}
              >
                <div className="flex items-center justify-between space-y-0 pb-2">
                  <h3 className="text-sm font-medium tracking-tight">
                    {stat.title}
                  </h3>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
                <div className="space-y-1">
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-muted-foreground text-xs">{stat.change}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="bg-card rounded-lg border">
              <div className="flex items-center justify-between p-6">
                <h2 className="text-lg font-semibold">Recent Bookings</h2>
                <Button size="sm" variant="outline">
                  View All
                </Button>
              </div>
              <div className="space-y-4 p-6 pt-0">
                {recentBookings.map((booking) => (
                  <div
                    className="flex items-center justify-between space-x-4 rounded-lg border p-4"
                    key={booking.id}
                  >
                    <div className="space-y-1">
                      <div className="font-medium">{booking.vehicle}</div>
                      <div className="text-muted-foreground text-sm">
                        {booking.requester} → {booking.destination}
                      </div>
                      <div className="text-muted-foreground text-xs">
                        {booking.date}
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(booking.status)}`}
                    >
                      {booking.status.replace("_", " ")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-card rounded-lg border p-6">
              <h2 className="mb-4 text-lg font-semibold">Quick Actions</h2>
              <div className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Calendar className="mr-2 h-4 w-4" />
                  New Booking Request
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Car className="mr-2 h-4 w-4" />
                  Add Vehicle
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <CheckSquare className="mr-2 h-4 w-4" />
                  Review Approvals
                </Button>
              </div>
            </div>

            <div className="bg-card rounded-lg border p-6">
              <h2 className="mb-4 text-lg font-semibold">Alerts</h2>
              <div className="space-y-3">
                <div className="flex items-start space-x-2 rounded-lg bg-red-50 p-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 text-red-600" />
                  <div className="text-sm">
                    <div className="font-medium text-red-800">
                      Maintenance Overdue
                    </div>
                    <div className="text-red-600">
                      Vehicle ABC-123 needs immediate service
                    </div>
                  </div>
                </div>
                <div className="flex items-start space-x-2 rounded-lg bg-yellow-50 p-3">
                  <CheckSquare className="mt-0.5 h-4 w-4 text-yellow-600" />
                  <div className="text-sm">
                    <div className="font-medium text-yellow-800">
                      Approval Required
                    </div>
                    <div className="text-yellow-600">
                      3 booking requests awaiting approval
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
