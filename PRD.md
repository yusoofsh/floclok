# Vehicle Booking Management System - Product Requirements Document (PRD)

## Project Overview

### Background

A nickel mining company with multiple locations (head office, branch office, and six mining sites across different regions) requires a web application to monitor and manage their vehicle fleet. The company operates both owned and rented vehicles for personnel transportation and goods transportation.

### Product Vision

Develop a comprehensive vehicle booking management system that enables efficient vehicle reservation, multi-level approval workflows, fuel consumption monitoring, service scheduling, and usage history tracking.

## Technical Stack & Architecture

### Current Codebase Foundation

- **Framework**: Next.js 15.5.0 with React 19.1.0
- **Backend**: Convex (real-time database and backend)
- **Styling**: Tailwind CSS v4.1.13
- **UI Components**: Radix UI with shadcn/ui components
- **Type Safety**: TypeScript with Zod validation
- **Form Handling**: TanStack React Form
- **Package Manager**: Bun
- **Code Quality**: Biome linter/formatter with Ultracite

### Architecture Pattern

- **Monorepo Structure**: Turborepo with apps/web and packages/backend
- **Desktop Support**: Tauri integration for native desktop app
- **Cloud Deployment**: Cloudflare Workers with OpenNext
- **Real-time Features**: Convex for live updates and collaboration

## Core Requirements

### 1. User Management & Authentication

#### User Roles

- **Admin**: System administrators with full access
- **Approver**: Personnel with approval authority (multi-level)
- **Employee**: Regular users who can request vehicles
- **Pool Manager**: Vehicle pool management staff
- **Driver**: Assigned vehicle drivers

#### Authentication Features

- Secure login/logout
- Role-based access control (RBAC)
- Session management
- Password reset functionality

### 2. Vehicle Booking System

#### Core Booking Features

- **Vehicle Reservation Request**
  - Date/time selection
  - Duration specification
  - Purpose description
  - Passenger count
  - Destination details
  - Priority level

- **Driver Assignment**
  - Admin can assign drivers
  - Driver availability checking
  - Driver schedule management

- **Multi-level Approval Workflow**
  - Minimum 2-level approval process
  - Configurable approval hierarchy
  - Email/in-app notifications
  - Approval status tracking
  - Comments/notes for each approval level

#### Vehicle Management

- **Vehicle Registration**
  - Vehicle type (personnel/goods transport)
  - Ownership type (owned/rented)
  - License plate, model, capacity
  - Fuel type and consumption rate
  - Insurance and registration details

- **Availability Management**
  - Real-time availability status
  - Maintenance scheduling
  - Service history tracking

### 3. Dashboard & Analytics

#### Main Dashboard Features

- **Vehicle Usage Analytics**
  - Usage statistics by vehicle
  - Monthly/quarterly usage reports
  - Peak usage time analysis
  - Vehicle utilization rates

- **Approval Queue**
  - Pending approvals for current user
  - Quick approve/reject actions
  - Approval history

- **Real-time Status**
  - Currently active bookings
  - Available vehicles
  - Vehicles under maintenance

#### Graphical Reports

- Vehicle usage trends (line charts)
- Vehicle type distribution (pie charts)
- Regional usage comparison (bar charts)
- Fuel consumption analysis
- Cost analysis (owned vs rented)

### 4. Reporting System

#### Export Capabilities

- **Excel Export** for all reports
- **PDF Generation** for formal reports
- **CSV Export** for data analysis

#### Report Types

- Periodic booking reports (daily/weekly/monthly)
- Vehicle utilization reports
- Fuel consumption reports
- Driver performance reports
- Cost analysis reports
- Maintenance schedule reports

### 5. Fleet Monitoring

#### Fuel Management

- Fuel consumption tracking
- Fuel cost analysis
- Fuel efficiency reports
- Refueling history

#### Maintenance Management

- Service scheduling
- Maintenance history
- Service reminders
- Maintenance cost tracking

#### Usage History

- Trip logs
- Mileage tracking
- Route information
- Usage patterns

## Database Schema Design

### Core Entities

```typescript
// Users and Authentication
interface User {
  id: string;
  email: string;
  name: string;
  role: "admin" | "approver" | "employee" | "pool_manager" | "driver";
  department: string;
  region: string;
  managerId?: string; // For approval hierarchy
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Vehicle Management
interface Vehicle {
  id: string;
  licensePlate: string;
  type: "personnel" | "goods";
  ownership: "owned" | "rented";
  brand: string;
  model: string;
  year: number;
  capacity: number;
  fuelType: "gasoline" | "diesel";
  status: "available" | "in_use" | "maintenance" | "retired";
  region: string;
  rentalCompany?: string;
  registrationExpiry: Date;
  insuranceExpiry: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Booking System
interface BookingRequest {
  id: string;
  requesterId: string;
  vehicleId: string;
  driverId?: string;
  startDate: Date;
  endDate: Date;
  destination: string;
  purpose: string;
  passengerCount: number;
  priority: "low" | "medium" | "high" | "urgent";
  status: "pending" | "approved" | "rejected" | "completed" | "cancelled";
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Approval Workflow
interface BookingApproval {
  id: string;
  bookingId: string;
  approverId: string;
  level: number; // 1, 2, 3, etc.
  status: "pending" | "approved" | "rejected";
  comments?: string;
  approvedAt?: Date;
  createdAt: Date;
}

// Trip Management
interface Trip {
  id: string;
  bookingId: string;
  vehicleId: string;
  driverId: string;
  startMileage: number;
  endMileage: number;
  fuelConsumed: number;
  actualStartTime: Date;
  actualEndTime: Date;
  route: string;
  status: "active" | "completed" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
}

// Maintenance Management
interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  type: "routine" | "repair" | "inspection";
  description: string;
  cost: number;
  performedBy: string;
  scheduledDate: Date;
  completedDate?: Date;
  status: "scheduled" | "in_progress" | "completed" | "cancelled";
  nextServiceDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Activity Logging
interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  details: object;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
}
```

## User Interface Requirements

### Design Principles

- **Responsive Design**: Mobile-first approach
- **Accessibility**: WCAG 2.1 AA compliance
- **Modern UI**: Clean, intuitive interface using shadcn/ui components
- **Dark/Light Mode**: Theme switching support
- **Progressive Enhancement**: Works without JavaScript

### Key Pages/Components

#### 1. Dashboard

- Overview cards with key metrics
- Interactive charts and graphs
- Quick action buttons
- Recent activity feed

#### 2. Booking Management

- Calendar view for scheduling
- Vehicle selection interface
- Multi-step booking form
- Approval workflow visualization

#### 3. Vehicle Fleet Overview

- Vehicle grid/list view
- Filter and search functionality
- Vehicle detail modals
- Status indicators

#### 4. Reports & Analytics

- Report builder interface
- Chart customization
- Export options
- Scheduled reports

#### 5. Administration

- User management interface
- System configuration
- Approval workflow setup
- Audit logs

## Technical Requirements

### Performance

- Page load time < 2 seconds
- Real-time updates with Convex
- Efficient data pagination
- Optimistic UI updates

### Security

- JWT-based authentication
- Role-based access control
- Input validation and sanitization
- Audit logging for all actions
- Secure API endpoints

### Scalability

- Horizontal scaling support
- Database query optimization
- Caching strategies
- CDN integration

### Integration

- Email notification system
- SMS alerts (optional)
- Excel/PDF export libraries
- Mapping services for routes

## Development Phases

### Phase 1: Foundation (Weeks 1-2)

- User authentication and authorization
- Basic vehicle and user management
- Core database schema implementation
- Basic UI components

### Phase 2: Core Features (Weeks 3-4)

- Vehicle booking system
- Multi-level approval workflow
- Dashboard with basic analytics
- Activity logging

### Phase 3: Advanced Features (Weeks 5-6)

- Advanced reporting and exports
- Fuel and maintenance management
- Enhanced dashboard with charts
- Mobile responsiveness

### Phase 4: Polish & Deployment (Weeks 7-8)

- UI/UX refinements
- Performance optimization
- Testing and bug fixes
- Deployment and documentation

## Success Metrics

### Key Performance Indicators (KPIs)

- Booking process completion time
- User adoption rate
- System uptime (99.9% target)
- Average approval processing time
- User satisfaction score

### Business Metrics

- Vehicle utilization improvement
- Fuel cost reduction
- Maintenance cost optimization
- Process efficiency gains

## Testing Strategy

### Test Coverage

- Unit tests for business logic
- Integration tests for API endpoints
- E2E tests for critical user flows
- Performance testing
- Security testing

### Quality Assurance

- Code review process
- Automated testing pipeline
- Manual testing for UI/UX
- Accessibility testing

## Documentation Requirements

### Technical Documentation

- API documentation
- Database schema documentation
- Deployment guide
- Configuration guide

### User Documentation

- User manual
- Admin guide
- Training materials
- Troubleshooting guide

### README.md Contents

```markdown
# Vehicle Booking Management System

## Default Credentials

- Admin: admin@company.com / admin123
- Pool Manager: pool@company.com / pool123
- Approver: approver@company.com / approver123
- Employee: employee@company.com / employee123

## Technical Specifications

- Next.js 15.5.0
- React 19.1.0
- Convex Database
- TypeScript 5.9.2
- Tailwind CSS 4.1.13

## Installation & Setup

[Detailed setup instructions]

## Usage Guide

[Comprehensive usage documentation]

## Features

[Feature list and descriptions]
```

## Risk Mitigation

### Technical Risks

- Database performance with large datasets
- Real-time synchronization issues
- Third-party service dependencies

### Business Risks

- User adoption resistance
- Complex approval workflows
- Data migration challenges

### Mitigation Strategies

- Performance monitoring and optimization
- Comprehensive testing
- User training and support
- Phased rollout approach

## Future Enhancements

### Potential Features

- Mobile app development
- GPS tracking integration
- Predictive maintenance
- AI-powered usage optimization
- Integration with ERP systems
- IoT vehicle monitoring
- Advanced analytics and ML insights

This PRD provides a comprehensive foundation for implementing the vehicle booking management system using the existing floclok codebase structure with Next.js, Convex, and modern TypeScript stack.
