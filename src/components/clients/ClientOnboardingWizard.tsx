'use client';

import { useState } from 'react';
import {
  Modal,
  Stepper,
  Button,
  Group,
  Stack,
  Text,
  TextInput,
  Select,
  Switch,
  Textarea,
  FileInput,
  Card,
  Badge,
  Alert,
  Box,
  Divider,
  Checkbox,
  List,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { useForm } from '@mantine/form';
import {
  IconUser,
  IconBuilding,
  IconFileText,
  IconCheck,
  IconAlertCircle,
  IconUpload,
  IconX,
} from '@tabler/icons-react';
import { Client, Company } from '@/lib/sample-data/types';
import { MockAPI } from '@/lib/mock-api';

interface ClientOnboardingWizardProps {
  opened: boolean;
  onClose: () => void;
  onSuccess: (client: Client, company: Company) => void;
}

interface OnboardingFormData {
  // Client Info
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  portalAccess: boolean;
  
  // Company Info
  companyName: string;
  industry: string;
  workDay: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday';
  fiscalYearEnd: Date;
  
  // Services & Documents
  services: string[];
  notes: string;
  documents: File[];
  
  // Agreements
  termsAccepted: boolean;
  privacyAccepted: boolean;
}

const industries = [
  'Technology', 'Healthcare', 'Retail', 'Manufacturing', 'Consulting',
  'Real Estate', 'Food Service', 'Construction', 'Education', 'Finance',
  'Legal Services', 'Marketing', 'Transportation', 'Entertainment', 'Non-Profit', 'Other',
];

const workDays = [
  { value: 'monday', label: 'Monday' },
  { value: 'tuesday', label: 'Tuesday' },
  { value: 'wednesday', label: 'Wednesday' },
  { value: 'thursday', label: 'Thursday' },
  { value: 'friday', label: 'Friday' },
];

const availableServices = [
  'Monthly Bookkeeping',
  'Quarterly Tax Preparation',
  'Annual Tax Filing',
  'Payroll Processing',
  'Financial Statement Preparation',
  'Bank Reconciliation',
  'Accounts Payable Management',
  'Accounts Receivable Management',
  'Sales Tax Filing',
  'Business Consulting',
];

const requiredDocuments = [
  'Business License',
  'Tax ID Documentation',
  'Bank Account Information',
  'Previous Year Tax Returns',
  'Chart of Accounts (if existing)',
  'Payroll Information (if applicable)',
];

export function ClientOnboardingWizard({ opened, onClose, onSuccess }: ClientOnboardingWizardProps) {
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<OnboardingFormData>({
    initialValues: {
      clientName: '',
      clientEmail: '',
      clientPhone: '',
      portalAccess: true,
      companyName: '',
      industry: '',
      workDay: 'monday',
      fiscalYearEnd: new Date(new Date().getFullYear(), 11, 31),
      services: [],
      notes: '',
      documents: [],
      termsAccepted: false,
      privacyAccepted: false,
    },
    validate: {
      clientName: (value) => (!value.trim() ? 'Client name is required' : null),
      clientEmail: (value) => {
        if (!value.trim()) return 'Email is required';
        if (!/^\S+@\S+\.\S+$/.test(value)) return 'Invalid email format';
        return null;
      },
      clientPhone: (value) => (!value.trim() ? 'Phone is required' : null),
      companyName: (value) => (!value.trim() ? 'Company name is required' : null),
      industry: (value) => (!value ? 'Industry is required' : null),
      services: (value) => (value.length === 0 ? 'Select at least one service' : null),
      termsAccepted: (value) => (!value ? 'You must accept the terms of service' : null),
      privacyAccepted: (value) => (!value ? 'You must accept the privacy policy' : null),
    },
  });

  const nextStep = () => {
    const currentStepValid = validateCurrentStep();
    if (currentStepValid) {
      setActive((current) => (current < 3 ? current + 1 : current));
    }
  };

  const prevStep = () => setActive((current) => (current > 0 ? current - 1 : current));

  const validateCurrentStep = () => {
    switch (active) {
      case 0:
        return !form.validateField('clientName').hasError &&
               !form.validateField('clientEmail').hasError &&
               !form.validateField('clientPhone').hasError;
      case 1:
        return !form.validateField('companyName').hasError &&
               !form.validateField('industry').hasError;
      case 2:
        return !form.validateField('services').hasError;
      case 3:
        return !form.validateField('termsAccepted').hasError &&
               !form.validateField('privacyAccepted').hasError;
      default:
        return true;
    }
  };

  const handleSubmit = async () => {
    const validation = form.validate();
    if (validation.hasErrors) {
      setError('Please complete all required fields');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Format phone number
      const phoneDigits = form.values.clientPhone.replace(/\D/g, '');
      const formattedPhone = `(${phoneDigits.slice(0, 3)}) ${phoneDigits.slice(3, 6)}-${phoneDigits.slice(6)}`;

      // Create client
      const clientData = {
        name: form.values.clientName,
        email: form.values.clientEmail,
        phone: formattedPhone,
        portalAccess: form.values.portalAccess,
      };

      const client = await MockAPI.createClient(clientData);

      // Create company (mock)
      const company: Company = {
        id: `company-${Date.now()}`,
        name: form.values.companyName,
        clientId: client.id,
        industry: form.values.industry,
        workDay: form.values.workDay,
        fiscalYearEnd: form.values.fiscalYearEnd,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      onSuccess(client, company);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create client');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    form.reset();
    setActive(0);
    setError(null);
    onClose();
  };

  const formatPhoneInput = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Client Onboarding Wizard"
      size="lg"
      closeOnClickOutside={false}
    >
      <Stack gap="md">
        {error && (
          <Alert
            icon={<IconAlertCircle size={16} />}
            color="red"
            variant="light"
          >
            {error}
          </Alert>
        )}

        <Stepper active={active} onStepClick={setActive} allowNextStepsSelect={false}>
          <Stepper.Step
            label="Client Information"
            description="Basic contact details"
            icon={<IconUser size={18} />}
          >
            <Stack gap="md" mt="md">
              <TextInput
                label="Full Name"
                placeholder="Enter client's full name"
                required
                {...form.getInputProps('clientName')}
              />

              <TextInput
                label="Email Address"
                placeholder="client@example.com"
                type="email"
                required
                {...form.getInputProps('clientEmail')}
              />

              <TextInput
                label="Phone Number"
                placeholder="(555) 123-4567"
                required
                {...form.getInputProps('clientPhone')}
                onChange={(e) => {
                  const formatted = formatPhoneInput(e.currentTarget.value);
                  form.setFieldValue('clientPhone', formatted);
                }}
              />

              <Switch
                label="Enable Client Portal Access"
                description="Allow client to access the portal for document sharing and communication"
                {...form.getInputProps('portalAccess', { type: 'checkbox' })}
              />
            </Stack>
          </Stepper.Step>

          <Stepper.Step
            label="Company Details"
            description="Business information"
            icon={<IconBuilding size={18} />}
          >
            <Stack gap="md" mt="md">
              <TextInput
                label="Company Name"
                placeholder="Enter company name"
                required
                {...form.getInputProps('companyName')}
              />

              <Select
                label="Industry"
                placeholder="Select industry"
                data={industries}
                required
                searchable
                {...form.getInputProps('industry')}
              />

              <Select
                label="Primary Work Day"
                placeholder="Select the main day for recurring tasks"
                data={workDays}
                required
                {...form.getInputProps('workDay')}
              />

              <DatePickerInput
                label="Fiscal Year End"
                placeholder="Select fiscal year end date"
                required
                {...form.getInputProps('fiscalYearEnd')}
              />
            </Stack>
          </Stepper.Step>

          <Stepper.Step
            label="Services & Documents"
            description="Select services and upload documents"
            icon={<IconFileText size={18} />}
          >
            <Stack gap="md" mt="md">
              <Box>
                <Text size="sm" fw={500} mb="xs">
                  Required Services *
                </Text>
                <Checkbox.Group
                  {...form.getInputProps('services')}
                >
                  <Stack gap="xs">
                    {availableServices.map((service) => (
                      <Checkbox
                        key={service}
                        value={service}
                        label={service}
                      />
                    ))}
                  </Stack>
                </Checkbox.Group>
              </Box>

              <Textarea
                label="Additional Notes"
                placeholder="Any specific requirements or notes about the client..."
                rows={3}
                {...form.getInputProps('notes')}
              />

              <Box>
                <Text size="sm" fw={500} mb="xs">
                  Document Collection
                </Text>
                <Card withBorder p="md">
                  <Text size="sm" c="dimmed" mb="sm">
                    Please collect the following documents from the client:
                  </Text>
                  <List size="sm" spacing="xs">
                    {requiredDocuments.map((doc) => (
                      <List.Item key={doc}>{doc}</List.Item>
                    ))}
                  </List>
                  
                  <Divider my="md" />
                  
                  <FileInput
                    label="Upload Documents (Optional)"
                    placeholder="Select files to upload"
                    multiple
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    leftSection={<IconUpload size={16} />}
                    {...form.getInputProps('documents')}
                  />
                  
                  {form.values.documents.length > 0 && (
                    <Stack gap="xs" mt="sm">
                      {form.values.documents.map((file, index) => (
                        <Group key={index} justify="space-between">
                          <Text size="sm">{file.name}</Text>
                          <Button
                            size="xs"
                            variant="light"
                            color="red"
                            onClick={() => {
                              const newFiles = [...form.values.documents];
                              newFiles.splice(index, 1);
                              form.setFieldValue('documents', newFiles);
                            }}
                          >
                            <IconX size={12} />
                          </Button>
                        </Group>
                      ))}
                    </Stack>
                  )}
                </Card>
              </Box>
            </Stack>
          </Stepper.Step>

          <Stepper.Step
            label="Review & Complete"
            description="Review and accept terms"
            icon={<IconCheck size={18} />}
          >
            <Stack gap="md" mt="md">
              <Card withBorder p="md">
                <Text size="lg" fw={600} mb="md">Review Information</Text>
                
                <Group gap="xl">
                  <Box>
                    <Text size="sm" fw={500} c="dimmed">Client</Text>
                    <Text>{form.values.clientName}</Text>
                    <Text size="sm">{form.values.clientEmail}</Text>
                    <Text size="sm">{form.values.clientPhone}</Text>
                  </Box>
                  
                  <Box>
                    <Text size="sm" fw={500} c="dimmed">Company</Text>
                    <Text>{form.values.companyName}</Text>
                    <Text size="sm">{form.values.industry}</Text>
                    <Text size="sm" tt="capitalize">Work Day: {form.values.workDay}</Text>
                  </Box>
                </Group>
                
                <Divider my="md" />
                
                <Box>
                  <Text size="sm" fw={500} c="dimmed" mb="xs">Selected Services</Text>
                  <Group gap="xs">
                    {form.values.services.map((service) => (
                      <Badge key={service} variant="light">
                        {service}
                      </Badge>
                    ))}
                  </Group>
                </Box>
              </Card>

              <Stack gap="sm">
                <Checkbox
                  label="I accept the Terms of Service"
                  required
                  {...form.getInputProps('termsAccepted', { type: 'checkbox' })}
                />
                <Checkbox
                  label="I accept the Privacy Policy"
                  required
                  {...form.getInputProps('privacyAccepted', { type: 'checkbox' })}
                />
              </Stack>
            </Stack>
          </Stepper.Step>
        </Stepper>

        <Group justify="space-between" mt="xl">
          <Button
            variant="light"
            onClick={prevStep}
            disabled={active === 0}
          >
            Back
          </Button>

          <Group gap="sm">
            <Button variant="light" onClick={handleClose}>
              Cancel
            </Button>
            
            {active < 3 ? (
              <Button onClick={nextStep}>
                Next
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                loading={loading}
                leftSection={<IconCheck size={16} />}
              >
                Complete Onboarding
              </Button>
            )}
          </Group>
        </Group>
      </Stack>
    </Modal>
  );
}