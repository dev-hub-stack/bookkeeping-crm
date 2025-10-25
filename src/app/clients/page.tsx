'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { 
  ClientList, 
  ClientDetail, 
  ClientForm, 
  CompanyForm, 
  ClientOnboardingWizard 
} from '@/components/clients';
import { Client, Company } from '@/lib/sample-data/types';
import { notifications } from '@mantine/notifications';

type ViewMode = 'list' | 'detail';

export default function ClientsPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clientFormOpened, setClientFormOpened] = useState(false);
  const [companyFormOpened, setCompanyFormOpened] = useState(false);
  const [onboardingOpened, setOnboardingOpened] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const handleClientSelect = (client: Client) => {
    setSelectedClient(client);
    setViewMode('detail');
  };

  const handleBackToList = () => {
    setSelectedClient(null);
    setViewMode('list');
  };

  const handleCreateClient = () => {
    setEditingClient(null);
    setClientFormOpened(true);
  };

  const handleEditClient = (client: Client) => {
    setEditingClient(client);
    setClientFormOpened(true);
  };

  const handleClientFormSuccess = (client: Client) => {
    notifications.show({
      title: 'Success',
      message: editingClient ? 'Client updated successfully' : 'Client created successfully',
      color: 'green',
    });
    
    if (!editingClient) {
      // If creating new client, show them in detail view
      setSelectedClient(client);
      setViewMode('detail');
    }
  };

  const handleAddCompany = () => {
    setCompanyFormOpened(true);
  };

  const handleCompanyFormSuccess = (company: Company) => {
    notifications.show({
      title: 'Success',
      message: 'Company added successfully',
      color: 'green',
    });
  };

  const handleOnboardingSuccess = (client: Client, company: Company) => {
    notifications.show({
      title: 'Welcome!',
      message: `${client.name} has been successfully onboarded`,
      color: 'green',
    });
    
    setSelectedClient(client);
    setViewMode('detail');
  };

  return (
    <ProtectedRoute>
      <AppLayout title="Clients">
        {viewMode === 'list' ? (
          <ClientList
            onClientSelect={handleClientSelect}
            onCreateClient={() => setOnboardingOpened(true)}
            onEditClient={handleEditClient}
          />
        ) : (
          selectedClient && (
            <ClientDetail
              client={selectedClient}
              onBack={handleBackToList}
              onEdit={() => handleEditClient(selectedClient)}
              onAddCompany={handleAddCompany}
            />
          )
        )}

        {/* Client Form Modal */}
        <ClientForm
          opened={clientFormOpened}
          onClose={() => setClientFormOpened(false)}
          onSuccess={handleClientFormSuccess}
          client={editingClient}
        />

        {/* Company Form Modal */}
        <CompanyForm
          opened={companyFormOpened}
          onClose={() => setCompanyFormOpened(false)}
          onSuccess={handleCompanyFormSuccess}
          clientId={selectedClient?.id || ''}
        />

        {/* Client Onboarding Wizard */}
        <ClientOnboardingWizard
          opened={onboardingOpened}
          onClose={() => setOnboardingOpened(false)}
          onSuccess={handleOnboardingSuccess}
        />
      </AppLayout>
    </ProtectedRoute>
  );
}