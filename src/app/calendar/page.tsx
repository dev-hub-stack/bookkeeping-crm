'use client';

import { AppLayout } from '@/components/layout/AppLayout';
import { Center, Text } from '@mantine/core';

export default function CalendarPage() {
  return (
    <AppLayout title="Calendar">
      <Center h={400}>
        <Text size="lg" c="dimmed">
          Calendar page - Coming soon
        </Text>
      </Center>
    </AppLayout>
  );
}