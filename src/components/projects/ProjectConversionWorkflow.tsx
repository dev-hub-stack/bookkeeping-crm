'use client';

import { useState, useEffect } from 'react';
import { 
  Card, 
  Text, 
  Group, 
  Stack,
  Badge,
  Button,
  Grid,
  ActionIcon,
  Modal,
  Select,
  Checkbox,
  Divider,
  Stepper,
  Alert,
  NumberInput,
  Textarea
} from '@mantine/core';
import { 
  IconArrowRight,
  IconCheck,
  IconAlertCircle,
  IconCalendar,
  IconRepeat,
  IconSettings,
  IconUser,
  IconClock,
  IconCurrencyDollar
} from '@tabler/icons-react';
import { generateAllSampleData } from '@/lib/sample-data/generators';
import type { Project, Client, Company } from '@/lib/sample-data/types';

interface ConversionCandidate extends Project {
  client: Client;
  company?: Company;
  conversionScore: number;
  conversionReasons: string[];
  suggestedServices: string[];
  estimatedMonthlyRevenue: number;
}

interface ConversionWorkflow {
  id: string;
  projectId: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  currentStep: number;
  steps: ConversionStep[];
  createdAt: Date;
  completedAt?: Date;
}

interface ConversionStep {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
  completedAt?: Date;
  notes?: string;
}

export function ProjectConversionWorkflow() {
  const [candidates, setCandidates] = useState<ConversionCandidate[]>([]);
  const [workflows, setWorkflows] = useState<ConversionWorkflow[]>([]);
  const [selectedProject, setSelectedProject] = useState<ConversionCandidate | null>(null);
  const [modalOpened, setModalOpened] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const sampleData = generateAllSampleData();
    
    // Filter completed projects that could be converted to recurring clients
    const completedProjects = sampleData.projects.filter(p => p.status === 'completed');
    
    const conversionCandidates: ConversionCandidate[] = completedProjects.map(project => {
      const client = sampleData.clients.find(c => c.id === project.clientId)!;
      const company = client.companies.find(c => c.id === project.companyId);
      
      // Calculate conversion score based on various factors
      let conversionScore = 0;
      const conversionReasons: string[] = [];
      const suggestedServices: string[] = [];
      
      // Project type scoring
      if (project.name.includes('Setup') || project.name.includes('QuickBooks')) {
        conversionScore += 30;
        conversionReasons.push('Successful system setup indicates ongoing need');
        suggestedServices.push('Monthly Bookkeeping', 'Quarterly Reviews');
      }
      
      if (project.name.includes('Cleanup')) {
        conversionScore += 25;
        conversionReasons.push('Cleanup projects often lead to ongoing maintenance');
        suggestedServices.push('Monthly Bookkeeping', 'Bank Reconciliation');
      }
      
      if (project.name.includes('Tax')) {
        conversionScore += 20;
        conversionReasons.push('Tax clients typically need year-round support');
        suggestedServices.push('Quarterly Tax Planning', 'Monthly Bookkeeping');
      }
      
      // Client engagement scoring
      if (project.actualHours > project.estimatedHours * 0.8) {
        conversionScore += 15;
        conversionReasons.push('High engagement during project');
      }
      
      // Company factors
      if (company) {
        conversionScore += 10;
        conversionReasons.push('Established business entity');
        
        if (['Technology', 'Healthcare', 'Real Estate'].includes(company.industry)) {
          conversionScore += 10;
          conversionReasons.push('Industry typically requires ongoing bookkeeping');
        }
      }
      
      // Random factors for demo
      if (Math.random() > 0.5) {
        conversionScore += Math.floor(Math.random() * 15);
        conversionReasons.push('Positive client feedback');
      }
      
      // Estimate monthly revenue
      const baseRate = project.hourlyRate;
      const estimatedMonthlyHours = project.name.includes('Setup') ? 8 : 
                                   project.name.includes('Cleanup') ? 12 : 6;
      const estimatedMonthlyRevenue = baseRate * estimatedMonthlyHours;
      
      return {
        ...project,
        client,
        company,
        conversionScore: Math.min(100, conversionScore),
        conversionReasons,
        suggestedServices,
        estimatedMonthlyRevenue
      };
    });
    
    // Sort by conversion score
    conversionCandidates.sort((a, b) => b.conversionScore - a.conversionScore);
    
    setCandidates(conversionCandidates);
    
    // Generate sample workflows
    const sampleWorkflows: ConversionWorkflow[] = conversionCandidates.slice(0, 3).map((candidate, index) => ({
      id: `workflow-${candidate.id}`,
      projectId: candidate.id,
      status: index === 0 ? 'in_progress' : 'pending',
      currentStep: index === 0 ? 2 : 0,
      createdAt: new Date(Date.now() - index * 7 * 24 * 60 * 60 * 1000),
      steps: [
        {
          id: 'step-1',
          title: 'Initial Assessment',
          description: 'Evaluate project success and client satisfaction',
          isCompleted: index === 0,
          completedAt: index === 0 ? new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) : undefined,
          notes: index === 0 ? 'Client expressed satisfaction with project outcomes' : undefined
        },
        {
          id: 'step-2',
          title: 'Service Proposal',
          description: 'Create and present ongoing service proposal',
          isCompleted: index === 0,
          completedAt: index === 0 ? new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) : undefined,
          notes: index === 0 ? 'Proposal sent for monthly bookkeeping services' : undefined
        },
        {
          id: 'step-3',
          title: 'Contract Negotiation',
          description: 'Negotiate terms and finalize service agreement',
          isCompleted: false
        },
        {
          id: 'step-4',
          title: 'Onboarding Setup',
          description: 'Set up recurring tasks and client workflows',
          isCompleted: false
        },
        {
          id: 'step-5',
          title: 'Service Launch',
          description: 'Begin ongoing service delivery',
          isCompleted: false
        }
      ]
    }));
    
    setWorkflows(sampleWorkflows);
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'green';
    if (score >= 60) return 'blue';
    if (score >= 40) return 'yellow';
    return 'red';
  };

  const getStatusColor = (status: ConversionWorkflow['status']) => {
    switch (status) {
      case 'completed': return 'green';
      case 'in_progress': return 'blue';
      case 'pending': return 'yellow';
      case 'cancelled': return 'red';
      default: return 'gray';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const startConversion = (candidate: ConversionCandidate) => {
    setSelectedProject(candidate);
    setActiveStep(0);
    setModalOpened(true);
  };

  return (
    <div className="space-y-6">
      {/* Conversion Overview */}
      <Grid>
        <Grid.Col span={{ base: 12, md: 3 }}>
          <Card withBorder padding="md" className="text-center">
            <Text size="xl" fw={700} c="blue">
              {candidates.length}
            </Text>
            <Text size="sm" c="dimmed">
              Conversion Candidates
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 3 }}>
          <Card withBorder padding="md" className="text-center">
            <Text size="xl" fw={700} c="green">
              {workflows.filter(w => w.status === 'completed').length}
            </Text>
            <Text size="sm" c="dimmed">
              Successful Conversions
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 3 }}>
          <Card withBorder padding="md" className="text-center">
            <Text size="xl" fw={700} c="yellow">
              {workflows.filter(w => w.status === 'in_progress').length}
            </Text>
            <Text size="sm" c="dimmed">
              In Progress
            </Text>
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 3 }}>
          <Card withBorder padding="md" className="text-center">
            <Text size="xl" fw={700} c="blue">
              {formatCurrency(
                candidates.reduce((sum, c) => sum + c.estimatedMonthlyRevenue, 0)
              )}
            </Text>
            <Text size="sm" c="dimmed">
              Potential Monthly Revenue
            </Text>
          </Card>
        </Grid.Col>
      </Grid> 
     {/* Active Workflows */}
      {workflows.filter(w => w.status === 'in_progress').length > 0 && (
        <Card withBorder>
          <Text fw={600} mb="md">Active Conversion Workflows</Text>
          <Stack gap="sm">
            {workflows.filter(w => w.status === 'in_progress').map((workflow) => {
              const candidate = candidates.find(c => c.id === workflow.projectId);
              if (!candidate) return null;
              
              return (
                <Card key={workflow.id} withBorder padding="sm">
                  <Group justify="space-between" mb="xs">
                    <div>
                      <Text fw={500}>{candidate.name}</Text>
                      <Text size="sm" c="dimmed">{candidate.client.name}</Text>
                    </div>
                    <Badge color={getStatusColor(workflow.status)} variant="light">
                      {workflow.status.replace('_', ' ')}
                    </Badge>
                  </Group>
                  
                  <Group justify="space-between" mb="sm">
                    <Text size="sm">
                      Step {workflow.currentStep + 1} of {workflow.steps.length}: {workflow.steps[workflow.currentStep]?.title}
                    </Text>
                    <Text size="sm" c="dimmed">
                      {Math.round((workflow.currentStep / workflow.steps.length) * 100)}% complete
                    </Text>
                  </Group>
                  
                  <Group justify="space-between">
                    <Text size="xs" c="dimmed">
                      Started: {workflow.createdAt.toLocaleDateString()}
                    </Text>
                    <Button size="xs" variant="light">
                      Continue Workflow
                    </Button>
                  </Group>
                </Card>
              );
            })}
          </Stack>
        </Card>
      )}

      {/* Conversion Candidates */}
      <Card withBorder>
        <Group justify="space-between" mb="md">
          <Text fw={600}>Conversion Candidates</Text>
          <Text size="sm" c="dimmed">
            Sorted by conversion score
          </Text>
        </Group>
        
        <Stack gap="sm">
          {candidates.slice(0, 10).map((candidate) => (
            <Card key={candidate.id} withBorder padding="md">
              <Group justify="space-between" mb="sm">
                <div>
                  <Group mb="xs">
                    <Text fw={500}>{candidate.name}</Text>
                    <Badge 
                      color={getScoreColor(candidate.conversionScore)} 
                      variant="light"
                    >
                      {candidate.conversionScore}% match
                    </Badge>
                  </Group>
                  <Text size="sm" c="dimmed">{candidate.client.name}</Text>
                  {candidate.company && (
                    <Text size="xs" c="dimmed">{candidate.company.industry}</Text>
                  )}
                </div>
                
                <div className="text-right">
                  <Text size="sm" fw={500}>
                    {formatCurrency(candidate.estimatedMonthlyRevenue)}/month
                  </Text>
                  <Text size="xs" c="dimmed">
                    Potential revenue
                  </Text>
                </div>
              </Group>

              <Grid mb="sm">
                <Grid.Col span={6}>
                  <Text size="xs" fw={500} mb="xs">Conversion Reasons:</Text>
                  <Stack gap="xs">
                    {candidate.conversionReasons.slice(0, 2).map((reason, index) => (
                      <Group key={index} gap="xs">
                        <IconCheck size={12} color="green" />
                        <Text size="xs">{reason}</Text>
                      </Group>
                    ))}
                  </Stack>
                </Grid.Col>
                
                <Grid.Col span={6}>
                  <Text size="xs" fw={500} mb="xs">Suggested Services:</Text>
                  <Group gap="xs">
                    {candidate.suggestedServices.map((service, index) => (
                      <Badge key={index} size="xs" variant="outline">
                        {service}
                      </Badge>
                    ))}
                  </Group>
                </Grid.Col>
              </Grid>

              <Group justify="space-between">
                <Group gap="xs">
                  <IconCalendar size={14} />
                  <Text size="xs" c="dimmed">
                    Completed: {candidate.endDate?.toLocaleDateString()}
                  </Text>
                </Group>
                
                <Group gap="xs">
                  <Button 
                    size="xs" 
                    variant="light"
                    onClick={() => startConversion(candidate)}
                  >
                    Start Conversion
                  </Button>
                  <ActionIcon size="sm" variant="light">
                    <IconSettings size={14} />
                  </ActionIcon>
                </Group>
              </Group>
            </Card>
          ))}
        </Stack>
      </Card>

      {/* Conversion Workflow Modal */}
      <Modal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        title={selectedProject ? `Convert ${selectedProject.name} to Recurring Client` : 'Conversion Workflow'}
        size="lg"
      >
        {selectedProject && (
          <Stack gap="md">
            <Alert icon={<IconAlertCircle size={16} />} color="blue">
              This workflow will guide you through converting a completed project into a recurring client relationship.
            </Alert>

            <Card withBorder padding="sm">
              <Group justify="space-between" mb="sm">
                <div>
                  <Text fw={500}>{selectedProject.name}</Text>
                  <Text size="sm" c="dimmed">{selectedProject.client.name}</Text>
                </div>
                <Badge color={getScoreColor(selectedProject.conversionScore)} size="lg">
                  {selectedProject.conversionScore}% match
                </Badge>
              </Group>
              
              <Grid>
                <Grid.Col span={6}>
                  <Group gap="xs">
                    <IconCurrencyDollar size={14} />
                    <Text size="sm">
                      Potential: {formatCurrency(selectedProject.estimatedMonthlyRevenue)}/month
                    </Text>
                  </Group>
                </Grid.Col>
                <Grid.Col span={6}>
                  <Group gap="xs">
                    <IconClock size={14} />
                    <Text size="sm">
                      Project Hours: {selectedProject.actualHours}h
                    </Text>
                  </Group>
                </Grid.Col>
              </Grid>
            </Card>

            <Stepper active={activeStep} onStepClick={setActiveStep} breakpoint="sm">
              <Stepper.Step 
                label="Assessment" 
                description="Evaluate conversion potential"
              >
                <Stack gap="md">
                  <Text size="sm">
                    Review the project success and client satisfaction to determine conversion viability.
                  </Text>
                  
                  <div>
                    <Text size="sm" fw={500} mb="xs">Conversion Factors:</Text>
                    <Stack gap="xs">
                      {selectedProject.conversionReasons.map((reason, index) => (
                        <Group key={index} gap="xs">
                          <Checkbox defaultChecked size="sm" />
                          <Text size="sm">{reason}</Text>
                        </Group>
                      ))}
                    </Stack>
                  </div>
                  
                  <Textarea
                    label="Assessment Notes"
                    placeholder="Add notes about client satisfaction, project outcomes, etc."
                    rows={3}
                  />
                </Stack>
              </Stepper.Step>

              <Stepper.Step 
                label="Proposal" 
                description="Create service proposal"
              >
                <Stack gap="md">
                  <Text size="sm">
                    Create a proposal for ongoing services based on the client's needs.
                  </Text>
                  
                  <div>
                    <Text size="sm" fw={500} mb="xs">Suggested Services:</Text>
                    <Stack gap="xs">
                      {selectedProject.suggestedServices.map((service, index) => (
                        <Group key={index} justify="space-between">
                          <Group gap="xs">
                            <Checkbox defaultChecked size="sm" />
                            <Text size="sm">{service}</Text>
                          </Group>
                          <NumberInput
                            size="xs"
                            w={100}
                            placeholder="Hours"
                            min={0}
                            max={40}
                          />
                        </Group>
                      ))}
                    </Stack>
                  </div>
                  
                  <NumberInput
                    label="Proposed Monthly Rate"
                    value={selectedProject.estimatedMonthlyRevenue}
                    prefix="$"
                    min={0}
                    max={10000}
                  />
                </Stack>
              </Stepper.Step>

              <Stepper.Step 
                label="Negotiation" 
                description="Finalize terms"
              >
                <Stack gap="md">
                  <Text size="sm">
                    Negotiate contract terms and finalize the service agreement.
                  </Text>
                  
                  <Select
                    label="Contract Type"
                    data={[
                      { value: 'monthly', label: 'Monthly Retainer' },
                      { value: 'hourly', label: 'Hourly Billing' },
                      { value: 'project', label: 'Project-Based' }
                    ]}
                    defaultValue="monthly"
                  />
                  
                  <NumberInput
                    label="Contract Duration (months)"
                    defaultValue={12}
                    min={1}
                    max={36}
                  />
                  
                  <Textarea
                    label="Special Terms"
                    placeholder="Any special terms or conditions"
                    rows={3}
                  />
                </Stack>
              </Stepper.Step>

              <Stepper.Step 
                label="Setup" 
                description="Configure recurring services"
              >
                <Stack gap="md">
                  <Text size="sm">
                    Set up recurring tasks and workflows for the new client relationship.
                  </Text>
                  
                  <Select
                    label="Service Start Date"
                    data={[
                      { value: 'immediate', label: 'Immediate' },
                      { value: 'next_month', label: 'Next Month' },
                      { value: 'custom', label: 'Custom Date' }
                    ]}
                    defaultValue="next_month"
                  />
                  
                  <Select
                    label="Assigned Team Member"
                    data={[
                      { value: 'current', label: 'Current Project Team' },
                      { value: 'dedicated', label: 'Dedicated Bookkeeper' },
                      { value: 'pool', label: 'Team Pool' }
                    ]}
                    defaultValue="current"
                  />
                  
                  <Checkbox
                    label="Set up recurring task templates"
                    defaultChecked
                  />
                  <Checkbox
                    label="Configure client portal access"
                    defaultChecked
                  />
                  <Checkbox
                    label="Schedule onboarding meeting"
                    defaultChecked
                  />
                </Stack>
              </Stepper.Step>

              <Stepper.Completed>
                <Stack gap="md" align="center">
                  <IconCheck size={48} color="green" />
                  <Text size="lg" fw={600}>Conversion Complete!</Text>
                  <Text size="sm" ta="center">
                    {selectedProject.client.name} has been successfully converted to a recurring client.
                    Ongoing services will begin as scheduled.
                  </Text>
                  
                  <Group>
                    <Button variant="outline">
                      View Client Dashboard
                    </Button>
                    <Button>
                      Set Up First Task
                    </Button>
                  </Group>
                </Stack>
              </Stepper.Completed>
            </Stepper>

            <Group justify="space-between" mt="xl">
              <Button 
                variant="outline" 
                onClick={() => setModalOpened(false)}
              >
                Cancel
              </Button>
              <Group>
                {activeStep > 0 && (
                  <Button 
                    variant="outline" 
                    onClick={() => setActiveStep(activeStep - 1)}
                  >
                    Previous
                  </Button>
                )}
                {activeStep < 4 && (
                  <Button onClick={() => setActiveStep(activeStep + 1)}>
                    Next Step
                  </Button>
                )}
                {activeStep === 4 && (
                  <Button onClick={() => setActiveStep(5)}>
                    Complete Conversion
                  </Button>
                )}
              </Group>
            </Group>
          </Stack>
        )}
      </Modal>
    </div>
  );
}