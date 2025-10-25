import { generateAllSampleData } from '../sample-data/generators';
import { User, Client, Company, Task, TimeEntry, Communication, Document, Project, TimerSession, CapacityEntry, BurnoutMetric } from '../sample-data/types';
import { seededRandom } from '../utils/seeded-random';

// Generate sample data lazily on first access (client-side only)
let sampleData: ReturnType<typeof generateAllSampleData> | null = null;

function getSampleData() {
  if (!sampleData) {
    // Only generate data on client-side to prevent hydration mismatches
    if (typeof window !== 'undefined') {
      sampleData = generateAllSampleData();
    } else {
      // Return empty data structure for SSR
      sampleData = {
        users: [],
        clients: [],
        companies: [],
        tasks: [],
        projects: [],
        timeEntries: [],
        timerSessions: [],
        capacityEntries: [],
        burnoutMetrics: [],
        documents: [],
        communications: [],
      };
    }
  }
  return sampleData;
}

// Simulate API delay
const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

// Mock API responses
export class MockAPI {
  // Users
  static async getUsers(): Promise<User[]> {
    await delay();
    return getSampleData().users;
  }

  static async getUserById(id: string): Promise<User | null> {
    await delay();
    return getSampleData().users.find(user => user.id === id) || null;
  }

  static async getCurrentUser(): Promise<User> {
    await delay();
    // Return the first user (firm admin) as current user
    return getSampleData().users[0];
  }

  // Clients
  static async getClients(): Promise<Client[]> {
    await delay();
    return getSampleData().clients;
  }

  static async getClientById(id: string): Promise<Client | null> {
    await delay();
    return getSampleData().clients.find(client => client.id === id) || null;
  }

  static async createClient(clientData: Partial<Client>): Promise<Client> {
    await delay();
    const newClient: Client = {
      id: seededRandom.id(),
      name: clientData.name || '',
      email: clientData.email || '',
      phone: clientData.phone || '',
      firmId: 'firm-1',
      companies: [],
      portalAccess: clientData.portalAccess || false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    getSampleData().clients.push(newClient);
    return newClient;
  }

  // Companies
  static async getCompanies(): Promise<Company[]> {
    await delay();
    return getSampleData().companies;
  }

  static async getCompaniesByClientId(clientId: string): Promise<Company[]> {
    await delay();
    return getSampleData().companies.filter(company => company.clientId === clientId);
  }

  static async getCompanyById(id: string): Promise<Company | null> {
    await delay();
    return getSampleData().companies.find(company => company.id === id) || null;
  }

  // Tasks
  static async getTasks(filters?: {
    status?: string;
    assignedUserId?: string;
    companyId?: string;
    priority?: string;
    type?: string;
  }): Promise<Task[]> {
    await delay();
    let tasks = [...getSampleData().tasks];

    if (filters) {
      if (filters.status) {
        tasks = tasks.filter(task => task.status === filters.status);
      }
      if (filters.assignedUserId) {
        tasks = tasks.filter(task => task.assignedUserId === filters.assignedUserId);
      }
      if (filters.companyId) {
        tasks = tasks.filter(task => task.companyId === filters.companyId);
      }
      if (filters.priority) {
        tasks = tasks.filter(task => task.priority === filters.priority);
      }
      if (filters.type) {
        tasks = tasks.filter(task => task.type === filters.type);
      }
    }

    return tasks;
  }

  static async getTaskById(id: string): Promise<Task | null> {
    await delay();
    return getSampleData().tasks.find(task => task.id === id) || null;
  }

  static async updateTaskStatus(id: string, status: string): Promise<Task | null> {
    await delay();
    const task = getSampleData().tasks.find(task => task.id === id);
    if (task) {
      task.status = status as Task['status'];
      task.updatedAt = new Date();
    }
    return task || null;
  }

  // Time Entries
  static async getTimeEntries(filters?: {
    userId?: string;
    taskId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<TimeEntry[]> {
    await delay();
    let timeEntries = [...getSampleData().timeEntries];

    if (filters) {
      if (filters.userId) {
        timeEntries = timeEntries.filter(entry => entry.userId === filters.userId);
      }
      if (filters.taskId) {
        timeEntries = timeEntries.filter(entry => entry.taskId === filters.taskId);
      }
      if (filters.startDate) {
        timeEntries = timeEntries.filter(entry => entry.date >= filters.startDate!);
      }
      if (filters.endDate) {
        timeEntries = timeEntries.filter(entry => entry.date <= filters.endDate!);
      }
    }

    return timeEntries;
  }

  static async createTimeEntry(entryData: Partial<TimeEntry>): Promise<TimeEntry> {
    await delay();
    const newEntry: TimeEntry = {
      id: seededRandom.id(),
      taskId: entryData.taskId,
      projectId: entryData.projectId,
      userId: entryData.userId || getSampleData().users[0].id,
      description: entryData.description || '',
      hours: entryData.hours || 0,
      date: entryData.date || new Date(),
      billable: entryData.billable || true,
      hourlyRate: entryData.hourlyRate,
      status: entryData.status || 'draft',
      approvedBy: entryData.approvedBy,
      approvedAt: entryData.approvedAt,
      rejectionReason: entryData.rejectionReason,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    getSampleData().timeEntries.push(newEntry);
    return newEntry;
  }

  // Projects
  static async getProjects(): Promise<Project[]> {
    await delay();
    return getSampleData().projects;
  }

  static async getProjectById(id: string): Promise<Project | null> {
    await delay();
    return getSampleData().projects.find(project => project.id === id) || null;
  }

  // Timer Sessions
  static async getActiveTimerSession(userId: string): Promise<TimerSession | null> {
    await delay();
    return getSampleData().timerSessions.find(session => 
      session.userId === userId && session.isActive
    ) || null;
  }

  static async startTimer(sessionData: Partial<TimerSession>): Promise<TimerSession> {
    await delay();
    const newSession: TimerSession = {
      id: seededRandom.id(),
      userId: sessionData.userId || getSampleData().users[0].id,
      taskId: sessionData.taskId,
      projectId: sessionData.projectId,
      description: sessionData.description || '',
      startTime: new Date(),
      isActive: true,
      totalSeconds: 0,
    };
    getSampleData().timerSessions.push(newSession);
    return newSession;
  }

  static async stopTimer(sessionId: string): Promise<TimeEntry | null> {
    await delay();
    const session = getSampleData().timerSessions.find(s => s.id === sessionId);
    if (session && session.isActive) {
      session.isActive = false;
      session.endTime = new Date();
      session.totalSeconds = Math.floor((session.endTime.getTime() - session.startTime.getTime()) / 1000);
      
      // Create time entry from session
      const timeEntry = await this.createTimeEntry({
        taskId: session.taskId,
        projectId: session.projectId,
        userId: session.userId,
        description: session.description,
        hours: Math.round((session.totalSeconds / 3600) * 4) / 4, // Round to quarter hours
        date: new Date(),
        billable: true,
        status: 'draft',
      });
      
      return timeEntry;
    }
    return null;
  }

  // Capacity Entries
  static async getCapacityEntries(filters?: {
    userId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<CapacityEntry[]> {
    await delay();
    let entries = [...getSampleData().capacityEntries];

    if (filters) {
      if (filters.userId) {
        entries = entries.filter(entry => entry.userId === filters.userId);
      }
      if (filters.startDate) {
        entries = entries.filter(entry => entry.date >= filters.startDate!);
      }
      if (filters.endDate) {
        entries = entries.filter(entry => entry.date <= filters.endDate!);
      }
    }

    return entries;
  }

  // Burnout Metrics
  static async getBurnoutMetrics(filters?: {
    userId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<BurnoutMetric[]> {
    await delay();
    let metrics = [...getSampleData().burnoutMetrics];

    if (filters) {
      if (filters.userId) {
        metrics = metrics.filter(metric => metric.userId === filters.userId);
      }
      if (filters.startDate) {
        metrics = metrics.filter(metric => metric.weekStartDate >= filters.startDate!);
      }
      if (filters.endDate) {
        metrics = metrics.filter(metric => metric.weekStartDate <= filters.endDate!);
      }
    }

    return metrics;
  }

  // Documents
  static async getDocuments(filters?: {
    clientId?: string;
    companyId?: string;
    taskId?: string;
    category?: string;
    status?: string;
    tags?: string[];
  }): Promise<Document[]> {
    await delay();
    let documents = [...getSampleData().documents];

    if (filters) {
      if (filters.clientId) {
        documents = documents.filter(doc => doc.clientId === filters.clientId);
      }
      if (filters.companyId) {
        documents = documents.filter(doc => doc.companyId === filters.companyId);
      }
      if (filters.taskId) {
        documents = documents.filter(doc => doc.taskId === filters.taskId);
      }
      if (filters.category) {
        documents = documents.filter(doc => doc.category === filters.category);
      }
      if (filters.status) {
        documents = documents.filter(doc => doc.status === filters.status);
      }
      if (filters.tags && filters.tags.length > 0) {
        documents = documents.filter(doc => 
          filters.tags!.some(tag => doc.tags.includes(tag))
        );
      }
    }

    return documents.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  static async getDocumentById(id: string): Promise<Document | null> {
    await delay();
    return getSampleData().documents.find(doc => doc.id === id) || null;
  }

  static async uploadDocument(documentData: Partial<Document>): Promise<Document> {
    await delay();
    const newDocument: Document = {
      id: seededRandom.id(),
      name: documentData.name || 'untitled',
      originalName: documentData.originalName || 'untitled',
      mimeType: documentData.mimeType || 'application/octet-stream',
      size: documentData.size || 0,
      category: documentData.category || 'other',
      tags: documentData.tags || [],
      clientId: documentData.clientId,
      companyId: documentData.companyId,
      taskId: documentData.taskId,
      uploadedBy: documentData.uploadedBy || getSampleData().users[0].id,
      status: 'pending',
      notes: documentData.notes,
      url: `/api/documents/${seededRandom.id()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    getSampleData().documents.push(newDocument);
    return newDocument;
  }

  static async updateDocumentStatus(id: string, status: Document['status'], approvedBy?: string, notes?: string): Promise<Document | null> {
    await delay();
    const document = getSampleData().documents.find(doc => doc.id === id);
    if (document) {
      document.status = status;
      document.updatedAt = new Date();
      if (status === 'approved' && approvedBy) {
        document.approvedBy = approvedBy;
        document.approvedAt = new Date();
      }
      if (notes) {
        document.notes = notes;
      }
    }
    return document || null;
  }

  static async deleteDocument(id: string): Promise<boolean> {
    await delay();
    const index = getSampleData().documents.findIndex(doc => doc.id === id);
    if (index !== -1) {
      getSampleData().documents.splice(index, 1);
      return true;
    }
    return false;
  }

  // Communications
  static async getCommunications(filters?: {
    clientId?: string;
    companyId?: string;
    taskId?: string;
    type?: string;
  }): Promise<Communication[]> {
    await delay();
    let communications = [...getSampleData().communications];

    if (filters) {
      if (filters.clientId) {
        communications = communications.filter(comm => comm.clientId === filters.clientId);
      }
      if (filters.companyId) {
        communications = communications.filter(comm => comm.companyId === filters.companyId);
      }
      if (filters.taskId) {
        communications = communications.filter(comm => comm.taskId === filters.taskId);
      }
      if (filters.type) {
        communications = communications.filter(comm => comm.type === filters.type);
      }
    }

    return communications.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  // Dashboard Stats
  static async getDashboardStats(): Promise<{
    totalClients: number;
    activeTasks: number;
    completedTasksThisMonth: number;
    totalHoursThisMonth: number;
    upcomingDeadlines: Task[];
    recentCommunications: Communication[];
  }> {
    await delay();
    
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const data = getSampleData();
    
    const activeTasks = data.tasks.filter(task => 
      task.status === 'in_progress' || task.status === 'not_started'
    );
    
    const completedTasksThisMonth = data.tasks.filter(task => 
      task.status === 'completed' && task.updatedAt >= startOfMonth
    );
    
    const timeEntriesThisMonth = data.timeEntries.filter(entry => 
      entry.date >= startOfMonth
    );
    
    const totalHoursThisMonth = timeEntriesThisMonth.reduce((sum, entry) => sum + entry.hours, 0);
    
    const upcomingDeadlines = data.tasks
      .filter(task => task.dueDate > now && task.status !== 'completed')
      .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
      .slice(0, 5);
    
    const recentCommunications = data.communications
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 10);

    return {
      totalClients: data.clients.length,
      activeTasks: activeTasks.length,
      completedTasksThisMonth: completedTasksThisMonth.length,
      totalHoursThisMonth,
      upcomingDeadlines,
      recentCommunications,
    };
  }
}