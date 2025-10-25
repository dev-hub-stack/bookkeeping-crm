'use client';

import { useState } from 'react';
import {
  Container,
  Card,
  Text,
  Title,
  Button,
  Stack,
  Group,
  Stepper,
  TextInput,
  Select,
  Textarea,
  Checkbox,
  FileInput,
  Paper,
  SimpleGrid,
  Badge,
  Alert,
  Progress,
  Divider,
} from '@mantine/core';
import {
  IconUser,
  IconBuilding,
  IconFileText,
  IconSettings,
  IconCheck,
  IconUpload,
  IconAlertCircle,
  IconInfoCircle,
} from '@tabler/icons-react';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  completed: boolean;
}

interface BusinessInfo {
  businessName: string;
  businessType: string;
  industry: string;
  ein: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  email: string;
  website: string;
  fiscalYearEnd: string;
  accountingSoftware: string;
  bankAccounts: string;
  employees: string;
  annualRevenue: string;
}

interface ContactInfo {
  primaryContactName: string;
  primaryContactEmail: string;
  primaryContactPhone: string;
  primaryContactRole: string;
  secondaryContactName: string;
  secondaryContactEmail: string;
  secondaryContactPhone: string;
  secondaryContactRole: string;
  preferredCommunication: string;
  timezone: string;
}

interface ServicePreferences {
  services: string[];
  frequency: string;
  workDay: string;
  specialRequirements: string;
  reportingPreferences: string[];
  meetingFrequency: string;
}

interface RequiredDocument {
  id: string;
  name: string;
  description: string;
  required: boolean;
  uploaded: boolean;
  file?: File;
}

export function ClientOnboarding() {
  const [activeStep, setActiveStep] = useState(0);
  const [businessInfo, setBusinessInfo] = useState<BusinessInfo>({
    businessName: '',
    businessType: '',
    industry: '',
    ein: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    phone: '',
    email: '',
    website: '',
    fiscalYearEnd: '',
    accountingSoftware: '',
    bankAccounts: '',
    employees: '',
    annualRevenue: '',
  });

  const [contactInfo, setContactInfo] = useState<ContactInfo>({
    primaryContactName: '',
    primaryContactEmail: '',
    primaryContactPhone: '',
    primaryContactRole: '',
    secondaryContactName: '',
    secondaryContactEmail: '',
    secondaryContactPhone: '',
    secondaryContactRole: '',
    preferredCommunication: '',
    timezone: '',
  });

  const [servicePreferences, setServicePreferences] = useState<ServicePreferences>({
    services: [],
    frequency: '',
    workDay: '',
    specialRequirements: '',
    reportingPreferences: [],
    meetingFrequency: '',
  });

  const [documents, setDocuments] = useState<RequiredDocument[]>([
    {
      id: 'bank-statements',
      name: 'Recent Bank Statements',
      description: 'Last 3 months of bank statements for all business accounts',
      required: true,
      uploaded: false,
    },
    {
      id: 'chart-of-accounts',
      name: 'Chart of Accounts',
      description: 'Current chart of accounts from your accounting software',
      required: true,
      uploaded: false,
    },
    {
      id: 'prior-tax-returns',
      name: 'Prior Year Tax Returns',
      description: 'Business tax returns for the last 2 years',
      required: true,
      uploaded: false,
    },
    {
      id: 'articles-incorporation',
      name: 'Articles of Incorporation',
      description: 'Legal formation documents for your business',
      required: true,
      uploaded: false,
    },
    {
      id: 'ein-letter',
      name: 'EIN Confirmation Letter',
      description: 'IRS letter confirming your Employer Identification Number',
      required: true,
      uploaded: false,
    },
    {
      id: 'operating-agreement',
      name: 'Operating Agreement',
      description: 'LLC operating agreement or corporate bylaws',
      required: false,
      uploaded: false,
    },
    {
      id: 'contracts',
      name: 'Key Contracts',
      description: 'Important vendor contracts, leases, or client agreements',
      required: false,
      uploaded: false,
    },
  ]);

  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const steps: OnboardingStep[] = [
    {
      id: 'business',
      title: 'Business Information',
      description: 'Tell us about your business',
      icon: <IconBuilding size={20} />,
      completed: false,
    },
    {
      id: 'contact',
      title: 'Contact Information',
      description: 'How we can reach you',
      icon: <IconUser size={20} />,
      completed: false,
    },
    {
      id: 'services',
      title: 'Service Preferences',
      description: 'Customize your service experience',
      icon: <IconSettings size={20} />,
      completed: false,
    },
    {
      id: 'documents',
      title: 'Document Upload',
      description: 'Upload required documents',
      icon: <IconFileText size={20} />,
      completed: false,
    },
    {
      id: 'review',
      title: 'Review & Submit',
      description: 'Review and complete setup',
      icon: <IconCheck size={20} />,
      completed: false,
    },
  ];

  const handleFileUpload = (documentId: string, file: File | null) => {
    setDocuments(prev => prev.map(doc => 
      doc.id === documentId 
        ? { ...doc, file: file || undefined, uploaded: !!file }
        : doc
    ));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 0: // Business Information
        return !!(businessInfo.businessName && businessInfo.businessType && 
                 businessInfo.industry && businessInfo.ein && businessInfo.address);
      case 1: // Contact Information
        return !!(contactInfo.primaryContactName && contactInfo.primaryContactEmail && 
                 contactInfo.primaryContactPhone && contactInfo.preferredCommunication);
      case 2: // Service Preferences
        return !!(servicePreferences.services.length > 0 && servicePreferences.frequency && 
                 servicePreferences.workDay);
      case 3: // Documents
        return documents.filter(doc => doc.required).every(doc => doc.uploaded);
      case 4: // Review
        return agreedToTerms;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep(prev => Math.min(prev + 1, steps.length - 1));
    }
  };

  const handlePrevious = () => {
    setActiveStep(prev => Math.max(prev - 1, 0));
  };

  const handleSubmit = async () => {
    if (!validateStep(activeStep)) return;

    setSubmitting(true);
    
    // Simulate submission
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // In real implementation, this would submit to API
    console.log('Onboarding data:', {
      businessInfo,
      contactInfo,
      servicePreferences,
      documents: documents.filter(doc => doc.uploaded),
    });

    setSubmitting(false);
    // Redirect to dashboard or show success message
  };

  const completedRequiredDocs = documents.filter(doc => doc.required && doc.uploaded).length;
  const totalRequiredDocs = documents.filter(doc => doc.required).length;
  const documentProgress = totalRequiredDocs > 0 ? (completedRequiredDocs / totalRequiredDocs) * 100 : 0;

  return (
    <Container size="lg" py="xl">
      <Card withBorder>
        <Stack gap="xl">
          {/* Header */}
          <div style={{ textAlign: 'center' }}>
            <Title order={1} mb="xs">Welcome to Our Bookkeeping Services</Title>
            <Text c="dimmed" size="lg">
              Let&apos;s get your account set up so we can start helping you manage your finances
            </Text>
          </div>

          {/* Progress Stepper */}
          <Stepper active={activeStep}>
            {steps.map((step, index) => (
              <Stepper.Step
                key={step.id}
                label={step.title}
                description={step.description}
                icon={step.icon}
                completedIcon={<IconCheck size={18} />}
              />
            ))}
          </Stepper>

          <Divider />

          {/* Step Content */}
          {activeStep === 0 && (
            <Stack gap="md">
              <Title order={2}>Business Information</Title>
              <Text c="dimmed">Please provide details about your business</Text>

              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                <TextInput
                  label="Business Name"
                  placeholder="Enter your business name"
                  value={businessInfo.businessName}
                  onChange={(e) => setBusinessInfo(prev => ({ ...prev, businessName: e.target.value }))}
                  required
                />
                <Select
                  label="Business Type"
                  placeholder="Select business type"
                  data={[
                    { value: 'llc', label: 'LLC' },
                    { value: 'corporation', label: 'Corporation' },
                    { value: 'partnership', label: 'Partnership' },
                    { value: 'sole-proprietorship', label: 'Sole Proprietorship' },
                    { value: 'nonprofit', label: 'Nonprofit' },
                  ]}
                  value={businessInfo.businessType}
                  onChange={(value) => setBusinessInfo(prev => ({ ...prev, businessType: value || '' }))}
                  required
                />
                <Select
                  label="Industry"
                  placeholder="Select your industry"
                  data={[
                    { value: 'retail', label: 'Retail' },
                    { value: 'professional-services', label: 'Professional Services' },
                    { value: 'construction', label: 'Construction' },
                    { value: 'healthcare', label: 'Healthcare' },
                    { value: 'technology', label: 'Technology' },
                    { value: 'manufacturing', label: 'Manufacturing' },
                    { value: 'real-estate', label: 'Real Estate' },
                    { value: 'other', label: 'Other' },
                  ]}
                  value={businessInfo.industry}
                  onChange={(value) => setBusinessInfo(prev => ({ ...prev, industry: value || '' }))}
                  required
                />
                <TextInput
                  label="EIN (Tax ID)"
                  placeholder="XX-XXXXXXX"
                  value={businessInfo.ein}
                  onChange={(e) => setBusinessInfo(prev => ({ ...prev, ein: e.target.value }))}
                  required
                />
              </SimpleGrid>

              <TextInput
                label="Business Address"
                placeholder="Street address"
                value={businessInfo.address}
                onChange={(e) => setBusinessInfo(prev => ({ ...prev, address: e.target.value }))}
                required
              />

              <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
                <TextInput
                  label="City"
                  placeholder="City"
                  value={businessInfo.city}
                  onChange={(e) => setBusinessInfo(prev => ({ ...prev, city: e.target.value }))}
                  required
                />
                <TextInput
                  label="State"
                  placeholder="State"
                  value={businessInfo.state}
                  onChange={(e) => setBusinessInfo(prev => ({ ...prev, state: e.target.value }))}
                  required
                />
                <TextInput
                  label="ZIP Code"
                  placeholder="ZIP"
                  value={businessInfo.zipCode}
                  onChange={(e) => setBusinessInfo(prev => ({ ...prev, zipCode: e.target.value }))}
                  required
                />
              </SimpleGrid>

              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                <TextInput
                  label="Phone Number"
                  placeholder="(555) 123-4567"
                  value={businessInfo.phone}
                  onChange={(e) => setBusinessInfo(prev => ({ ...prev, phone: e.target.value }))}
                />
                <TextInput
                  label="Email Address"
                  placeholder="business@example.com"
                  value={businessInfo.email}
                  onChange={(e) => setBusinessInfo(prev => ({ ...prev, email: e.target.value }))}
                />
              </SimpleGrid>
            </Stack>
          )}

          {activeStep === 1 && (
            <Stack gap="md">
              <Title order={2}>Contact Information</Title>
              <Text c="dimmed">Who should we contact for bookkeeping matters?</Text>

              <Paper withBorder p="md">
                <Title order={4} mb="md">Primary Contact</Title>
                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                  <TextInput
                    label="Full Name"
                    placeholder="John Doe"
                    value={contactInfo.primaryContactName}
                    onChange={(e) => setContactInfo(prev => ({ ...prev, primaryContactName: e.target.value }))}
                    required
                  />
                  <TextInput
                    label="Email"
                    placeholder="john@example.com"
                    value={contactInfo.primaryContactEmail}
                    onChange={(e) => setContactInfo(prev => ({ ...prev, primaryContactEmail: e.target.value }))}
                    required
                  />
                  <TextInput
                    label="Phone"
                    placeholder="(555) 123-4567"
                    value={contactInfo.primaryContactPhone}
                    onChange={(e) => setContactInfo(prev => ({ ...prev, primaryContactPhone: e.target.value }))}
                    required
                  />
                  <TextInput
                    label="Role/Title"
                    placeholder="Owner, CFO, etc."
                    value={contactInfo.primaryContactRole}
                    onChange={(e) => setContactInfo(prev => ({ ...prev, primaryContactRole: e.target.value }))}
                  />
                </SimpleGrid>
              </Paper>

              <Paper withBorder p="md">
                <Title order={4} mb="md">Secondary Contact (Optional)</Title>
                <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                  <TextInput
                    label="Full Name"
                    placeholder="Jane Smith"
                    value={contactInfo.secondaryContactName}
                    onChange={(e) => setContactInfo(prev => ({ ...prev, secondaryContactName: e.target.value }))}
                  />
                  <TextInput
                    label="Email"
                    placeholder="jane@example.com"
                    value={contactInfo.secondaryContactEmail}
                    onChange={(e) => setContactInfo(prev => ({ ...prev, secondaryContactEmail: e.target.value }))}
                  />
                  <TextInput
                    label="Phone"
                    placeholder="(555) 123-4567"
                    value={contactInfo.secondaryContactPhone}
                    onChange={(e) => setContactInfo(prev => ({ ...prev, secondaryContactPhone: e.target.value }))}
                  />
                  <TextInput
                    label="Role/Title"
                    placeholder="Manager, Accountant, etc."
                    value={contactInfo.secondaryContactRole}
                    onChange={(e) => setContactInfo(prev => ({ ...prev, secondaryContactRole: e.target.value }))}
                  />
                </SimpleGrid>
              </Paper>

              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                <Select
                  label="Preferred Communication Method"
                  placeholder="How should we contact you?"
                  data={[
                    { value: 'email', label: 'Email' },
                    { value: 'phone', label: 'Phone' },
                    { value: 'text', label: 'Text Message' },
                    { value: 'portal', label: 'Client Portal' },
                  ]}
                  value={contactInfo.preferredCommunication}
                  onChange={(value) => setContactInfo(prev => ({ ...prev, preferredCommunication: value || '' }))}
                  required
                />
                <Select
                  label="Time Zone"
                  placeholder="Select your time zone"
                  data={[
                    { value: 'EST', label: 'Eastern Time (EST)' },
                    { value: 'CST', label: 'Central Time (CST)' },
                    { value: 'MST', label: 'Mountain Time (MST)' },
                    { value: 'PST', label: 'Pacific Time (PST)' },
                  ]}
                  value={contactInfo.timezone}
                  onChange={(value) => setContactInfo(prev => ({ ...prev, timezone: value || '' }))}
                />
              </SimpleGrid>
            </Stack>
          )}

          {activeStep === 2 && (
            <Stack gap="md">
              <Title order={2}>Service Preferences</Title>
              <Text c="dimmed">Customize your bookkeeping service experience</Text>

              <Paper withBorder p="md">
                <Title order={4} mb="md">Services Needed</Title>
                <Checkbox.Group
                  value={servicePreferences.services}
                  onChange={(value) => setServicePreferences(prev => ({ ...prev, services: value }))}
                >
                  <Stack gap="xs">
                    <Checkbox value="bookkeeping" label="Monthly Bookkeeping" />
                    <Checkbox value="payroll" label="Payroll Processing" />
                    <Checkbox value="tax-prep" label="Tax Preparation" />
                    <Checkbox value="financial-reports" label="Financial Reporting" />
                    <Checkbox value="accounts-payable" label="Accounts Payable Management" />
                    <Checkbox value="accounts-receivable" label="Accounts Receivable Management" />
                    <Checkbox value="consulting" label="Financial Consulting" />
                  </Stack>
                </Checkbox.Group>
              </Paper>

              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                <Select
                  label="Service Frequency"
                  placeholder="How often do you need services?"
                  data={[
                    { value: 'weekly', label: 'Weekly' },
                    { value: 'bi-weekly', label: 'Bi-weekly' },
                    { value: 'monthly', label: 'Monthly' },
                    { value: 'quarterly', label: 'Quarterly' },
                  ]}
                  value={servicePreferences.frequency}
                  onChange={(value) => setServicePreferences(prev => ({ ...prev, frequency: value || '' }))}
                  required
                />
                <Select
                  label="Preferred Work Day"
                  placeholder="When should we work on your books?"
                  data={[
                    { value: 'monday', label: 'Monday' },
                    { value: 'tuesday', label: 'Tuesday' },
                    { value: 'wednesday', label: 'Wednesday' },
                    { value: 'thursday', label: 'Thursday' },
                    { value: 'friday', label: 'Friday' },
                  ]}
                  value={servicePreferences.workDay}
                  onChange={(value) => setServicePreferences(prev => ({ ...prev, workDay: value || '' }))}
                  required
                />
              </SimpleGrid>

              <Textarea
                label="Special Requirements"
                placeholder="Any specific requirements or preferences for your bookkeeping?"
                value={servicePreferences.specialRequirements}
                onChange={(e) => setServicePreferences(prev => ({ ...prev, specialRequirements: e.target.value }))}
                minRows={3}
              />
            </Stack>
          )}

          {activeStep === 3 && (
            <Stack gap="md">
              <Group justify="space-between">
                <div>
                  <Title order={2}>Document Upload</Title>
                  <Text c="dimmed">Upload the required documents to get started</Text>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <Text size="sm" c="dimmed">Progress</Text>
                  <Progress value={documentProgress} size="lg" />
                  <Text size="xs" c="dimmed" mt="xs">
                    {completedRequiredDocs} of {totalRequiredDocs} required documents
                  </Text>
                </div>
              </Group>

              {completedRequiredDocs < totalRequiredDocs && (
                <Alert
                  icon={<IconAlertCircle size={16} />}
                  title="Required Documents Missing"
                  color="orange"
                >
                  Please upload all required documents to continue with the onboarding process.
                </Alert>
              )}

              <Stack gap="md">
                {documents.map((document) => (
                  <Paper key={document.id} withBorder p="md">
                    <Group justify="space-between" mb="xs">
                      <Group>
                        <IconFileText size={20} />
                        <div>
                          <Text fw={500}>{document.name}</Text>
                          <Text size="sm" c="dimmed">{document.description}</Text>
                        </div>
                      </Group>
                      <Group>
                        {document.required && (
                          <Badge color="red" size="sm">Required</Badge>
                        )}
                        {document.uploaded && (
                          <Badge color="green" size="sm">
                            <IconCheck size={12} />
                          </Badge>
                        )}
                      </Group>
                    </Group>

                    <FileInput
                      placeholder={document.uploaded ? document.file?.name : "Choose file"}
                      leftSection={<IconUpload size={16} />}
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                      onChange={(file) => handleFileUpload(document.id, file)}
                      clearable
                    />
                  </Paper>
                ))}
              </Stack>
            </Stack>
          )}

          {activeStep === 4 && (
            <Stack gap="md">
              <Title order={2}>Review & Submit</Title>
              <Text c="dimmed">Please review your information and submit to complete onboarding</Text>

              <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
                <Paper withBorder p="md">
                  <Title order={4} mb="md">Business Information</Title>
                  <Stack gap="xs">
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Business Name:</Text>
                      <Text size="sm">{businessInfo.businessName}</Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Type:</Text>
                      <Text size="sm">{businessInfo.businessType}</Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Industry:</Text>
                      <Text size="sm">{businessInfo.industry}</Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">EIN:</Text>
                      <Text size="sm">{businessInfo.ein}</Text>
                    </Group>
                  </Stack>
                </Paper>

                <Paper withBorder p="md">
                  <Title order={4} mb="md">Contact Information</Title>
                  <Stack gap="xs">
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Primary Contact:</Text>
                      <Text size="sm">{contactInfo.primaryContactName}</Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Email:</Text>
                      <Text size="sm">{contactInfo.primaryContactEmail}</Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Phone:</Text>
                      <Text size="sm">{contactInfo.primaryContactPhone}</Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Preferred Contact:</Text>
                      <Text size="sm">{contactInfo.preferredCommunication}</Text>
                    </Group>
                  </Stack>
                </Paper>

                <Paper withBorder p="md">
                  <Title order={4} mb="md">Service Preferences</Title>
                  <Stack gap="xs">
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Services:</Text>
                      <Text size="sm">{servicePreferences.services.length} selected</Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Frequency:</Text>
                      <Text size="sm">{servicePreferences.frequency}</Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Work Day:</Text>
                      <Text size="sm">{servicePreferences.workDay}</Text>
                    </Group>
                  </Stack>
                </Paper>

                <Paper withBorder p="md">
                  <Title order={4} mb="md">Documents</Title>
                  <Stack gap="xs">
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Required Documents:</Text>
                      <Text size="sm">{completedRequiredDocs}/{totalRequiredDocs}</Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm" c="dimmed">Optional Documents:</Text>
                      <Text size="sm">{documents.filter(d => !d.required && d.uploaded).length}</Text>
                    </Group>
                  </Stack>
                </Paper>
              </SimpleGrid>

              <Alert
                icon={<IconInfoCircle size={16} />}
                title="What happens next?"
                color="blue"
              >
                After you submit this information, our team will review your documents and contact you within 1-2 business days to schedule your kickoff meeting and begin your bookkeeping services.
              </Alert>

              <Checkbox
                label="I agree to the terms of service and privacy policy"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.currentTarget.checked)}
                required
              />
            </Stack>
          )}

          {/* Navigation */}
          <Group justify="space-between" mt="xl">
            <Button
              variant="light"
              onClick={handlePrevious}
              disabled={activeStep === 0}
            >
              Previous
            </Button>

            {activeStep < steps.length - 1 ? (
              <Button
                onClick={handleNext}
                disabled={!validateStep(activeStep)}
              >
                Next Step
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={!validateStep(activeStep)}
                loading={submitting}
              >
                Complete Onboarding
              </Button>
            )}
          </Group>
        </Stack>
      </Card>
    </Container>
  );
}