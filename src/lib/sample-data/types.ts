export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'firm_admin' | 'manager' | 'bookkeeper' | 'client_portal';
  firmId: string;
  isActive: boolean;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  firmId: string;
  companies: Company[];
  portalAccess: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Company {
  id: string;
  name: string;
  clientId: string;
  workDay: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday';
  fiscalYearEnd: Date;
  industry: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  type: 'bookkeeping' | 'tax_prep' | 'payroll' | 'cleanup' | 'setup' | 'consultation';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'not_started' | 'in_progress' | 'pending_client' | 'completed' | 'cancelled';
  companyId: string;
  assignedUserId: string;
  estimatedHours: number;
  actualHours: number;
  dueDate: Date;
  startDate: Date;
  isRecurring: boolean;
  recurrenceRule?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TimeEntry {
  id: string;
  taskId?: string;
  projectId?: string;
  userId: string;
  description: string;
  hours: number;
  date: Date;
  billable: boolean;
  hourlyRate?: number;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedAt?: Date;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  clientId: string;
  companyId?: string;
  status: 'active' | 'completed' | 'on_hold' | 'cancelled';
  startDate: Date;
  endDate?: Date;
  estimatedHours: number;
  actualHours: number;
  hourlyRate: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectMilestone {
  id: string;
  projectId: string;
  title: string;
  description: string;
  dueDate: Date;
  completedDate?: Date;
  status: 'not_started' | 'in_progress' | 'completed' | 'overdue';
  assignedUserId?: string;
  order: number;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  category: 'cleanup' | 'setup' | 'tax_prep' | 'audit' | 'consultation' | 'custom';
  estimatedHours: number;
  hourlyRate: number;
  isActive: boolean;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TimerSession {
  id: string;
  userId: string;
  taskId?: string;
  projectId?: string;
  description: string;
  startTime: Date;
  endTime?: Date;
  isActive: boolean;
  totalSeconds: number;
}

export interface CapacityEntry {
  id: string;
  userId: string;
  date: Date;
  availableHours: number;
  scheduledHours: number;
  actualHours: number;
  type: 'work' | 'pto' | 'holiday' | 'sick';
  notes?: string;
}

export interface BurnoutMetric {
  id: string;
  userId: string;
  weekStartDate: Date;
  totalHours: number;
  overtimeHours: number;
  weekendHours: number;
  consecutiveDays: number;
  burnoutScore: number; // 0-100, higher is worse
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

export interface Communication {
  id: string;
  type: 'email' | 'sms' | 'call' | 'chat' | 'portal';
  direction: 'inbound' | 'outbound';
  subject?: string;
  body: string;
  clientId?: string;
  companyId?: string;
  taskId?: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Document {
  id: string;
  name: string;
  originalName: string;
  mimeType: string;
  size: number;
  category: 'tax_documents' | 'financial_statements' | 'bank_statements' | 'receipts' | 'contracts' | 'other';
  tags: string[];
  clientId?: string;
  companyId?: string;
  taskId?: string;
  uploadedBy: string;
  status: 'pending' | 'approved' | 'rejected' | 'archived';
  approvedBy?: string;
  approvedAt?: Date;
  notes?: string;
  url: string; // Mock URL for file access
  createdAt: Date;
  updatedAt: Date;
}