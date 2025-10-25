import { User, Client, Company, Task, TimeEntry, Communication, Project, TimerSession, CapacityEntry, BurnoutMetric } from './types';
import { seededRandom } from '../utils/seeded-random';
import { getConsistentNow, getConsistentDate } from '../utils/date';

// Sample data arrays
const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa', 'James', 'Maria'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
const companyNames = ['Acme Corp', 'TechStart Inc', 'Green Valley LLC', 'Metro Services', 'Sunrise Consulting', 'Blue Ocean Enterprises', 'Peak Performance Co', 'Golden Gate Solutions', 'Riverside Industries', 'Mountain View Partners'];
const industries = ['Technology', 'Healthcare', 'Retail', 'Manufacturing', 'Consulting', 'Real Estate', 'Food Service', 'Construction', 'Education', 'Finance'];
const taskTypes: Task['type'][] = ['bookkeeping', 'tax_prep', 'payroll', 'cleanup', 'setup', 'consultation'];
const priorities: Task['priority'][] = ['low', 'medium', 'high', 'urgent'];
const statuses: Task['status'][] = ['not_started', 'in_progress', 'pending_client', 'completed', 'cancelled'];

function generateId(): string {
  return seededRandom.id();
}

function randomChoice<T>(array: T[]): T {
  return seededRandom.choice(array);
}

function randomDate(start: Date, end: Date): Date {
  return seededRandom.date(start, end);
}

export function generateUsers(count: number = 10): User[] {
  const users: User[] = [];
  const firmId = 'firm-1';
  
  for (let i = 0; i < count; i++) {
    const firstName = randomChoice(firstNames);
    const lastName = randomChoice(lastNames);
    const role = i === 0 ? 'firm_admin' : randomChoice(['manager', 'bookkeeper', 'bookkeeper', 'bookkeeper']); // More bookkeepers
    
    users.push({
      id: generateId(),
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@bookkeepingfirm.com`,
      firstName,
      lastName,
      role: role as User['role'],
      firmId,
      isActive: true,
      createdAt: randomDate(new Date(2023, 0, 1), getConsistentDate()),
      updatedAt: getConsistentDate(),
    });
  }
  
  return users;
}

export function generateClients(count: number = 20): Client[] {
  const clients: Client[] = [];
  const firmId = 'firm-1';
  
  for (let i = 0; i < count; i++) {
    const firstName = randomChoice(firstNames);
    const lastName = randomChoice(lastNames);
    
    clients.push({
      id: generateId(),
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@email.com`,
      phone: `(555) ${seededRandom.nextInt(100, 999)}-${seededRandom.nextInt(1000, 9999)}`,
      firmId,
      companies: [], // Will be populated separately
      portalAccess: seededRandom.next() > 0.3,
      createdAt: randomDate(new Date(2023, 0, 1), getConsistentDate()),
      updatedAt: getConsistentDate(),
    });
  }
  
  return clients;
}

export function generateCompanies(clients: Client[], count: number = 25): Company[] {
  const companies: Company[] = [];
  const workDays: Company['workDay'][] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
  
  for (let i = 0; i < count; i++) {
    const client = randomChoice(clients);
    const fiscalYearEnd = new Date(2024, seededRandom.nextInt(0, 11), 1);
    
    const company: Company = {
      id: generateId(),
      name: randomChoice(companyNames),
      clientId: client.id,
      workDay: randomChoice(workDays),
      fiscalYearEnd,
      industry: randomChoice(industries),
      createdAt: randomDate(new Date(2023, 0, 1), getConsistentDate()),
      updatedAt: getConsistentDate(),
    };
    
    companies.push(company);
    client.companies.push(company);
  }
  
  return companies;
}

export function generateTasks(companies: Company[], users: User[], count: number = 100): Task[] {
  const tasks: Task[] = [];
  const bookkeepers = users.filter(u => u.role === 'bookkeeper');
  
  for (let i = 0; i < count; i++) {
    const company = randomChoice(companies);
    const assignedUser = randomChoice(bookkeepers);
    const dueDate = randomDate(getConsistentDate(), new Date(getConsistentNow() + 30 * 24 * 60 * 60 * 1000)); // Next 30 days
    const startDate = new Date(dueDate.getTime() - seededRandom.next() * 7 * 24 * 60 * 60 * 1000); // Up to 7 days before due
    
    tasks.push({
      id: generateId(),
      title: `${randomChoice(['Monthly', 'Weekly', 'Quarterly'])} ${randomChoice(['Bookkeeping', 'Reconciliation', 'Payroll Processing', 'Tax Preparation', 'Financial Review'])}`,
      description: `Complete ${randomChoice(['bank reconciliation', 'expense categorization', 'invoice processing', 'payroll review', 'financial statement preparation'])} for ${company.name}`,
      type: randomChoice(taskTypes),
      priority: randomChoice(priorities),
      status: randomChoice(statuses),
      companyId: company.id,
      assignedUserId: assignedUser.id,
      estimatedHours: seededRandom.nextInt(1, 8),
      actualHours: seededRandom.nextInt(0, 6),
      dueDate,
      startDate,
      isRecurring: seededRandom.next() > 0.4, // 60% recurring
      recurrenceRule: seededRandom.next() > 0.4 ? 'FREQ=MONTHLY;INTERVAL=1' : undefined,
      createdAt: randomDate(new Date(2023, 0, 1), getConsistentDate()),
      updatedAt: getConsistentDate(),
    });
  }
  
  return tasks;
}

export function generateProjects(clients: Client[], companies: Company[], count: number = 15): Project[] {
  const projects: Project[] = [];
  const projectNames = [
    'Year-End Cleanup', 'QuickBooks Setup', 'Payroll Implementation', 
    'Tax Preparation', 'Financial Statement Audit', 'System Migration',
    'Compliance Review', 'Process Optimization', 'Training Program'
  ];
  
  for (let i = 0; i < count; i++) {
    const client = randomChoice(clients);
    const company = client.companies.length > 0 ? randomChoice(client.companies) : undefined;
    const startDate = randomDate(new Date(getConsistentNow() - 90 * 24 * 60 * 60 * 1000), getConsistentDate());
    const endDate = seededRandom.next() > 0.3 ? randomDate(startDate, new Date(getConsistentNow() + 60 * 24 * 60 * 60 * 1000)) : undefined;
    
    projects.push({
      id: generateId(),
      name: randomChoice(projectNames),
      description: `${randomChoice(projectNames)} project for ${client.name}`,
      clientId: client.id,
      companyId: company?.id,
      status: randomChoice(['active', 'completed', 'on_hold', 'cancelled']),
      startDate,
      endDate,
      estimatedHours: seededRandom.nextInt(20, 200),
      actualHours: seededRandom.nextInt(10, 180),
      hourlyRate: seededRandom.nextInt(75, 200),
      createdAt: startDate,
      updatedAt: getConsistentDate(),
    });
  }
  
  return projects;
}

export function generateTimeEntries(tasks: Task[], projects: Project[], users: User[], count: number = 200): TimeEntry[] {
  const timeEntries: TimeEntry[] = [];
  const statuses: TimeEntry['status'][] = ['draft', 'submitted', 'approved', 'rejected'];
  
  for (let i = 0; i < count; i++) {
    const task = seededRandom.next() > 0.3 ? randomChoice(tasks) : undefined; // 70% task-related
    const project = seededRandom.next() > 0.7 ? randomChoice(projects) : undefined; // 30% project-related
    const user = randomChoice(users.filter(u => u.role === 'bookkeeper'));
    const status = randomChoice(statuses);
    const hours = Math.round((seededRandom.next() * 4 + 0.5) * 4) / 4; // Quarter-hour increments
    
    timeEntries.push({
      id: generateId(),
      taskId: task?.id,
      projectId: project?.id,
      userId: user.id,
      description: task ? `Work on ${task.title}` : project ? `Work on ${project.name}` : 'General administrative work',
      hours,
      date: randomDate(new Date(getConsistentNow() - 30 * 24 * 60 * 60 * 1000), getConsistentDate()),
      billable: seededRandom.next() > 0.1, // 90% billable
      hourlyRate: seededRandom.nextInt(75, 150),
      status,
      approvedBy: status === 'approved' ? randomChoice(users.filter(u => u.role === 'manager' || u.role === 'firm_admin')).id : undefined,
      approvedAt: status === 'approved' ? randomDate(new Date(getConsistentNow() - 7 * 24 * 60 * 60 * 1000), getConsistentDate()) : undefined,
      rejectionReason: status === 'rejected' ? 'Insufficient detail provided' : undefined,
      createdAt: randomDate(new Date(2023, 0, 1), getConsistentDate()),
      updatedAt: getConsistentDate(),
    });
  }
  
  return timeEntries;
}

export function generateTimerSessions(tasks: Task[], projects: Project[], users: User[], count: number = 10): TimerSession[] {
  const sessions: TimerSession[] = [];
  
  for (let i = 0; i < count; i++) {
    const task = seededRandom.next() > 0.5 ? randomChoice(tasks) : undefined;
    const project = seededRandom.next() > 0.7 ? randomChoice(projects) : undefined;
    const user = randomChoice(users.filter(u => u.role === 'bookkeeper'));
    const startTime = randomDate(new Date(getConsistentNow() - 2 * 24 * 60 * 60 * 1000), getConsistentDate());
    const isActive = i < 2; // Only first 2 are active
    const endTime = isActive ? undefined : new Date(startTime.getTime() + seededRandom.nextInt(30, 480) * 60 * 1000); // 30min to 8hrs
    const totalSeconds = endTime ? Math.floor((endTime.getTime() - startTime.getTime()) / 1000) : Math.floor((getConsistentNow() - startTime.getTime()) / 1000);
    
    sessions.push({
      id: generateId(),
      userId: user.id,
      taskId: task?.id,
      projectId: project?.id,
      description: task ? `Working on ${task.title}` : project ? `Working on ${project.name}` : 'General work',
      startTime,
      endTime,
      isActive,
      totalSeconds,
    });
  }
  
  return sessions;
}

export function generateCapacityEntries(users: User[], count: number = 100): CapacityEntry[] {
  const entries: CapacityEntry[] = [];
  const bookkeepers = users.filter(u => u.role === 'bookkeeper');
  
  for (let i = 0; i < count; i++) {
    const user = randomChoice(bookkeepers);
    const date = randomDate(new Date(getConsistentNow() - 30 * 24 * 60 * 60 * 1000), new Date(getConsistentNow() + 30 * 24 * 60 * 60 * 1000));
    const type = randomChoice(['work', 'pto', 'holiday', 'sick']);
    const availableHours = type === 'work' ? 8 : 0;
    const scheduledHours = type === 'work' ? seededRandom.nextInt(6, 9) : 0;
    const actualHours = type === 'work' ? scheduledHours + (seededRandom.next() - 0.5) * 2 : 0;
    
    entries.push({
      id: generateId(),
      userId: user.id,
      date,
      availableHours,
      scheduledHours,
      actualHours: Math.max(0, actualHours),
      type: type as CapacityEntry['type'],
      notes: type !== 'work' ? `${type.toUpperCase()} day` : undefined,
    });
  }
  
  return entries;
}

export function generateBurnoutMetrics(users: User[], count: number = 50): BurnoutMetric[] {
  const metrics: BurnoutMetric[] = [];
  const bookkeepers = users.filter(u => u.role === 'bookkeeper');
  
  for (let i = 0; i < count; i++) {
    const user = randomChoice(bookkeepers);
    const weekStartDate = new Date(getConsistentNow() - (i * 7 + seededRandom.nextInt(0, 7)) * 24 * 60 * 60 * 1000);
    weekStartDate.setDate(weekStartDate.getDate() - weekStartDate.getDay()); // Start of week
    
    const totalHours = seededRandom.nextInt(35, 65);
    const overtimeHours = Math.max(0, totalHours - 40);
    const weekendHours = seededRandom.nextInt(0, 10);
    const consecutiveDays = seededRandom.nextInt(5, 14);
    
    // Calculate burnout score (0-100)
    let burnoutScore = 0;
    burnoutScore += Math.min(overtimeHours * 2, 20); // Overtime penalty
    burnoutScore += Math.min(weekendHours * 3, 15); // Weekend work penalty
    burnoutScore += Math.min(consecutiveDays * 2, 30); // Consecutive days penalty
    burnoutScore += Math.max(0, (totalHours - 50) * 1.5); // High total hours penalty
    
    const riskLevel = burnoutScore < 25 ? 'low' : burnoutScore < 50 ? 'medium' : burnoutScore < 75 ? 'high' : 'critical';
    
    metrics.push({
      id: generateId(),
      userId: user.id,
      weekStartDate,
      totalHours,
      overtimeHours,
      weekendHours,
      consecutiveDays,
      burnoutScore: Math.min(100, burnoutScore),
      riskLevel: riskLevel as BurnoutMetric['riskLevel'],
    });
  }
  
  return metrics;
}

export function generateDocuments(clients: Client[], companies: Company[], tasks: Task[], users: User[], count: number = 80): Document[] {
  const documents: Document[] = [];
  const categories: Document['category'][] = ['tax_documents', 'financial_statements', 'bank_statements', 'receipts', 'contracts', 'other'];
  const statuses: Document['status'][] = ['pending', 'approved', 'rejected', 'archived'];
  
  const documentNames = [
    'Tax Return 2023.pdf',
    'Bank Statement - January.pdf',
    'Profit & Loss Statement.xlsx',
    'Balance Sheet Q4.pdf',
    'Receipt - Office Supplies.jpg',
    'Service Agreement.docx',
    'Payroll Summary.pdf',
    'Invoice Template.xlsx',
    'Expense Report.pdf',
    'W-9 Form.pdf',
    '1099 Forms.pdf',
    'Chart of Accounts.xlsx',
  ];
  
  const mimeTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
  ];
  
  const tagOptions = [
    'urgent', 'reviewed', 'quarterly', 'annual', 'monthly', 'client-provided',
    'internal', 'draft', 'final', 'signed', 'pending-signature', 'archived'
  ];

  for (let i = 0; i < count; i++) {
    const client = randomChoice(clients);
    const company = client.companies.length > 0 ? randomChoice(client.companies) : undefined;
    const task = seededRandom.next() > 0.6 ? randomChoice(tasks) : undefined;
    const user = randomChoice(users.filter(u => u.role !== 'client_portal'));
    const category = randomChoice(categories);
    const status = randomChoice(statuses);
    const originalName = randomChoice(documentNames);
    const mimeType = randomChoice(mimeTypes);
    
    // Generate 1-3 random tags
    const numTags = seededRandom.nextInt(1, 4);
    const tags: string[] = [];
    for (let j = 0; j < numTags; j++) {
      const tag = randomChoice(tagOptions);
      if (!tags.includes(tag)) {
        tags.push(tag);
      }
    }

    const document: Document = {
      id: generateId(),
      name: `${category}_${originalName.replace(/\s+/g, '_').toLowerCase()}`,
      originalName,
      mimeType,
      size: seededRandom.nextInt(50000, 5000000), // 50KB to 5MB
      category,
      tags,
      clientId: client.id,
      companyId: company?.id,
      taskId: task?.id,
      uploadedBy: user.id,
      status,
      approvedBy: status === 'approved' ? randomChoice(users.filter(u => u.role === 'manager' || u.role === 'firm_admin')).id : undefined,
      approvedAt: status === 'approved' ? randomDate(new Date(getConsistentNow() - 7 * 24 * 60 * 60 * 1000), getConsistentDate()) : undefined,
      notes: seededRandom.next() > 0.7 ? 'Document reviewed and processed' : undefined,
      url: `/api/documents/${generateId()}`, // Mock URL
      createdAt: randomDate(new Date(getConsistentNow() - 60 * 24 * 60 * 60 * 1000), getConsistentDate()),
      updatedAt: getConsistentDate(),
    };

    documents.push(document);
  }

  return documents;
}

export function generateCommunications(clients: Client[], companies: Company[], tasks: Task[], users: User[], count: number = 150): Communication[] {
  const communications: Communication[] = [];
  const communicationTypes: Communication['type'][] = ['email', 'sms', 'call', 'chat', 'portal'];
  const directions: Communication['direction'][] = ['inbound', 'outbound'];
  
  const emailSubjects = [
    'Monthly Bookkeeping Questions',
    'Invoice Approval Needed',
    'Tax Document Request',
    'Payroll Processing Update',
    'Financial Statement Review',
    'Expense Categorization Query',
    'Bank Reconciliation Issues',
  ];
  
  const messageBodies = [
    'Please review the attached financial statements and let me know if you have any questions.',
    'I need the missing receipts for the expenses from last month to complete the reconciliation.',
    'Your monthly bookkeeping is complete. The reports are available in your portal.',
    'Can you confirm the payroll amounts for this period?',
    'I noticed some unusual transactions that need clarification.',
    'The tax documents are ready for your review and signature.',
    'Please provide the bank statements for the missing period.',
  ];
  
  for (let i = 0; i < count; i++) {
    const type = randomChoice(communicationTypes);
    const client = randomChoice(clients);
    const company = client.companies.length > 0 ? randomChoice(client.companies) : undefined;
    const task = seededRandom.next() > 0.5 ? randomChoice(tasks) : undefined;
    const user = randomChoice(users.filter(u => u.role !== 'client_portal'));
    
    communications.push({
      id: generateId(),
      type,
      direction: randomChoice(directions),
      subject: type === 'email' ? randomChoice(emailSubjects) : undefined,
      body: randomChoice(messageBodies),
      clientId: client.id,
      companyId: company?.id,
      taskId: task?.id,
      userId: user.id,
      createdAt: randomDate(new Date(getConsistentNow() - 30 * 24 * 60 * 60 * 1000), getConsistentDate()),
      updatedAt: getConsistentDate(),
    });
  }
  
  return communications;
}

// Generate all sample data
export function generateAllSampleData() {
  const users = generateUsers(10);
  const clients = generateClients(20);
  const companies = generateCompanies(clients, 25);
  const tasks = generateTasks(companies, users, 100);
  const projects = generateProjects(clients, companies, 15);
  const timeEntries = generateTimeEntries(tasks, projects, users, 200);
  const timerSessions = generateTimerSessions(tasks, projects, users, 10);
  const capacityEntries = generateCapacityEntries(users, 100);
  const burnoutMetrics = generateBurnoutMetrics(users, 50);
  const documents = generateDocuments(clients, companies, tasks, users, 80);
  const communications = generateCommunications(clients, companies, tasks, users, 150);
  
  return {
    users,
    clients,
    companies,
    tasks,
    projects,
    timeEntries,
    timerSessions,
    capacityEntries,
    burnoutMetrics,
    documents,
    communications,
  };
}