# Bookkeeping CRM System

A comprehensive CRM and task management system designed specifically for bookkeeping and accounting firms.

## Features

- **Client Management**: Company-based account structure with client relationships
- **Task Management**: Recurring tasks, projects, and capacity planning
- **Communication Integration**: Email, SMS, chat, and client portal messaging
- **Time Tracking**: Task-specific and general time tracking with billing
- **Dashboard**: Real-time overview of tasks, deadlines, and communications
- **Responsive Design**: Clean, professional interface with left navigation sidebar

## Technology Stack

- **Frontend**: Next.js 15 with App Router, TypeScript, Mantine UI, Tailwind CSS 4
- **State Management**: Built-in React state with sample data generators
- **Styling**: Mantine component library with custom bookkeeping-focused theme
- **Icons**: Tabler Icons React

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Navigate to the project directory:
   ```bash
   cd bookkeeping-crm
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production with Turbopack
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx         # Root layout with Mantine provider
│   ├── page.tsx           # Dashboard page
│   └── [feature]/         # Feature-specific pages
├── components/
│   └── layout/            # Layout components (Sidebar, Header, AppLayout)
├── lib/
│   ├── mock-api/          # Mock API layer for development
│   └── sample-data/       # Sample data generators and types
└── theme/
    └── mantine-theme.ts   # Mantine theme configuration
```

## Features Implemented

### ✅ Frontend Foundation Setup
- [x] Next.js 15 project with App Router and TypeScript
- [x] Mantine component library with bookkeeping-focused theme
- [x] Tailwind CSS 4 for custom styling and white-label capabilities
- [x] Responsive layout with left navigation sidebar
- [x] Sample data generators and mock API layer

### Dashboard
- Real-time stats (clients, tasks, hours)
- Upcoming deadlines table
- Recent communications feed
- Quick action buttons

### Navigation
- Collapsible left sidebar
- Professional header with search and user menu
- Responsive design for mobile and desktop

### Sample Data
- Realistic bookkeeping firm data
- Users, clients, companies, tasks, time entries, communications
- Mock API with filtering and CRUD operations

## Next Steps

This foundation is ready for implementing the remaining features:
- Authentication system
- CRM functionality
- Task management
- Time tracking
- Communication integration
- Reporting and analytics

## Requirements Addressed

This implementation addresses the following requirements:
- **10.1**: Clean, organized interface with simple colors
- **10.2**: Left-hand navigation bar as primary navigation
- **10.3**: Logo integration and white-label customization support
- **10.4**: User-friendly interface with intuitive item location
- **10.5**: Limited task display to prevent overwhelm

## Development Notes

- Uses Next.js 15 with Turbopack for faster development builds
- Mantine v7 provides the component library with custom theme
- Tailwind CSS 4 for utility-first styling
- TypeScript for type safety
- Sample data generators create realistic test data
- Mock API simulates backend functionality