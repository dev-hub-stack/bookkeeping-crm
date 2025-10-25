'use client';

import { useState, useEffect } from 'react';
import {
  Table,
  Text,
  Badge,
  Group,
  ActionIcon,
  TextInput,
  Select,
  Button,
  Stack,
  Card,
  Avatar,
  Tooltip,
  Pagination,
  Loader,
  Center,
  Box,
} from '@mantine/core';
import {
  IconSearch,
  IconEye,
  IconEdit,
  IconPlus,
  IconBuilding,
  IconMail,
  IconPhone,
  IconFilter,
  IconFilterOff,
} from '@tabler/icons-react';
import { Client, Company } from '@/lib/sample-data/types';
import { MockAPI } from '@/lib/mock-api';

interface ClientListProps {
  onClientSelect?: (client: Client) => void;
  onCreateClient?: () => void;
  onEditClient?: (client: Client) => void;
}

export function ClientList({ onClientSelect, onCreateClient, onEditClient }: ClientListProps) {
  const [clients, setClients] = useState<Client[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState<string>('');
  const [portalAccessFilter, setPortalAccessFilter] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [clientsData, companiesData] = await Promise.all([
        MockAPI.getClients(),
        MockAPI.getCompanies(),
      ]);
      setClients(clientsData);
      setCompanies(companiesData);
    } catch (error) {
      console.error('Failed to load clients:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get unique industries for filter
  const industries = Array.from(new Set(companies.map(c => c.industry))).sort();

  // Filter clients based on search and filters
  const filteredClients = clients.filter(client => {
    const matchesSearch = 
      client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.phone.includes(searchQuery);

    const clientCompanies = companies.filter(c => c.clientId === client.id);
    const matchesIndustry = !industryFilter || 
      clientCompanies.some(c => c.industry === industryFilter);

    const matchesPortalAccess = !portalAccessFilter ||
      (portalAccessFilter === 'yes' && client.portalAccess) ||
      (portalAccessFilter === 'no' && !client.portalAccess);

    return matchesSearch && matchesIndustry && matchesPortalAccess;
  });

  // Pagination
  const totalPages = Math.ceil(filteredClients.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedClients = filteredClients.slice(startIndex, startIndex + itemsPerPage);

  const clearFilters = () => {
    setSearchQuery('');
    setIndustryFilter('');
    setPortalAccessFilter('');
    setCurrentPage(1);
  };

  const hasActiveFilters = searchQuery || industryFilter || portalAccessFilter;

  if (loading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    );
  }

  return (
    <Stack gap="md">
      {/* Header with search and filters */}
      <Card withBorder p="md">
        <Group justify="space-between" mb="md">
          <Text size="lg" fw={600}>
            Clients ({filteredClients.length})
          </Text>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={onCreateClient}
          >
            Add Client
          </Button>
        </Group>

        <Group gap="md">
          <TextInput
            placeholder="Search clients..."
            leftSection={<IconSearch size={16} />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.currentTarget.value)}
            style={{ flex: 1 }}
          />
          
          <Select
            placeholder="Industry"
            data={industries.map(industry => ({ value: industry, label: industry }))}
            value={industryFilter}
            onChange={(value) => setIndustryFilter(value || '')}
            clearable
            w={150}
          />

          <Select
            placeholder="Portal Access"
            data={[
              { value: 'yes', label: 'Has Access' },
              { value: 'no', label: 'No Access' },
            ]}
            value={portalAccessFilter}
            onChange={(value) => setPortalAccessFilter(value || '')}
            clearable
            w={150}
          />

          {hasActiveFilters && (
            <Tooltip label="Clear all filters">
              <ActionIcon
                variant="light"
                color="gray"
                onClick={clearFilters}
              >
                <IconFilterOff size={16} />
              </ActionIcon>
            </Tooltip>
          )}
        </Group>
      </Card>

      {/* Client table */}
      <Card withBorder>
        {paginatedClients.length === 0 ? (
          <Center h={200}>
            <Stack align="center" gap="sm">
              <IconFilter size={48} color="gray" />
              <Text c="dimmed">
                {hasActiveFilters ? 'No clients match your filters' : 'No clients found'}
              </Text>
              {hasActiveFilters && (
                <Button variant="light" onClick={clearFilters}>
                  Clear filters
                </Button>
              )}
            </Stack>
          </Center>
        ) : (
          <Table.ScrollContainer minWidth={800}>
            <Table verticalSpacing="sm" highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Client</Table.Th>
                  <Table.Th>Contact Info</Table.Th>
                  <Table.Th>Companies</Table.Th>
                  <Table.Th>Portal Access</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {paginatedClients.map((client) => {
                  const clientCompanies = companies.filter(c => c.clientId === client.id);
                  const uniqueIndustries = Array.from(new Set(clientCompanies.map(c => c.industry)));

                  return (
                    <Table.Tr key={client.id}>
                      <Table.Td>
                        <Group gap="sm">
                          <Avatar
                            size="sm"
                            radius="xl"
                            color="blue"
                          >
                            {client.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </Avatar>
                          <Box>
                            <Text fw={500}>{client.name}</Text>
                            <Text size="xs" c="dimmed">
                              Client since {client.createdAt.toLocaleDateString()}
                            </Text>
                          </Box>
                        </Group>
                      </Table.Td>

                      <Table.Td>
                        <Stack gap={4}>
                          <Group gap="xs">
                            <IconMail size={14} />
                            <Text size="sm">{client.email}</Text>
                          </Group>
                          <Group gap="xs">
                            <IconPhone size={14} />
                            <Text size="sm">{client.phone}</Text>
                          </Group>
                        </Stack>
                      </Table.Td>

                      <Table.Td>
                        <Stack gap={4}>
                          <Group gap="xs">
                            <IconBuilding size={14} />
                            <Text size="sm" fw={500}>
                              {clientCompanies.length} {clientCompanies.length === 1 ? 'company' : 'companies'}
                            </Text>
                          </Group>
                          {uniqueIndustries.length > 0 && (
                            <Group gap={4}>
                              {uniqueIndustries.slice(0, 2).map(industry => (
                                <Badge key={industry} size="xs" variant="light">
                                  {industry}
                                </Badge>
                              ))}
                              {uniqueIndustries.length > 2 && (
                                <Badge size="xs" variant="outline">
                                  +{uniqueIndustries.length - 2}
                                </Badge>
                              )}
                            </Group>
                          )}
                        </Stack>
                      </Table.Td>

                      <Table.Td>
                        <Badge
                          color={client.portalAccess ? 'green' : 'gray'}
                          variant={client.portalAccess ? 'light' : 'outline'}
                        >
                          {client.portalAccess ? 'Enabled' : 'Disabled'}
                        </Badge>
                      </Table.Td>

                      <Table.Td>
                        <Group gap="xs">
                          <Tooltip label="View details">
                            <ActionIcon
                              variant="light"
                              size="sm"
                              onClick={() => onClientSelect?.(client)}
                            >
                              <IconEye size={16} />
                            </ActionIcon>
                          </Tooltip>
                          <Tooltip label="Edit client">
                            <ActionIcon
                              variant="light"
                              size="sm"
                              onClick={() => onEditClient?.(client)}
                            >
                              <IconEdit size={16} />
                            </ActionIcon>
                          </Tooltip>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}

        {totalPages > 1 && (
          <Group justify="center" mt="md">
            <Pagination
              value={currentPage}
              onChange={setCurrentPage}
              total={totalPages}
              size="sm"
            />
          </Group>
        )}
      </Card>
    </Stack>
  );
}