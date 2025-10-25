'use client';

import { SegmentedControl, Group, ActionIcon, Tooltip } from '@mantine/core';
import { 
  IconLayoutKanban, 
  IconCalendar, 
  IconChartBar, 
  IconList,
  IconFilter,
  IconSearch,
  IconPlus
} from '@tabler/icons-react';

export type TaskView = 'board' | 'calendar' | 'gantt' | 'list';

interface TaskViewSelectorProps {
  currentView: TaskView;
  onViewChange: (view: TaskView) => void;
  onFilterClick: () => void;
  onSearchClick: () => void;
  onCreateTask: () => void;
}

export function TaskViewSelector({ 
  currentView, 
  onViewChange, 
  onFilterClick, 
  onSearchClick, 
  onCreateTask 
}: TaskViewSelectorProps) {
  const viewOptions = [
    { value: 'board', label: 'Board', icon: IconLayoutKanban },
    { value: 'calendar', label: 'Calendar', icon: IconCalendar },
    { value: 'gantt', label: 'Gantt', icon: IconChartBar },
    { value: 'list', label: 'List', icon: IconList },
  ];

  return (
    <Group justify="space-between" mb="md">
      <SegmentedControl
        value={currentView}
        onChange={(value) => onViewChange(value as TaskView)}
        data={viewOptions.map(option => ({
          value: option.value,
          label: (
            <Group gap="xs">
              <option.icon size={16} />
              <span>{option.label}</span>
            </Group>
          ),
        }))}
      />
      
      <Group gap="xs">
        <Tooltip label="Search tasks">
          <ActionIcon variant="light" onClick={onSearchClick}>
            <IconSearch size={16} />
          </ActionIcon>
        </Tooltip>
        
        <Tooltip label="Filter tasks">
          <ActionIcon variant="light" onClick={onFilterClick}>
            <IconFilter size={16} />
          </ActionIcon>
        </Tooltip>
        
        <Tooltip label="Create new task">
          <ActionIcon variant="filled" onClick={onCreateTask}>
            <IconPlus size={16} />
          </ActionIcon>
        </Tooltip>
      </Group>
    </Group>
  );
}