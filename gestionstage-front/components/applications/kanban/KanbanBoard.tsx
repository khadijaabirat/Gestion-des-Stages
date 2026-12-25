'use client';

import { getAvatarUrl } from '@/lib/api';
import { useState } from 'react';
import { motion } from 'framer-motion';
import KanbanColumn from './KanbanColumn';
import { toast } from 'react-hot-toast';

interface Application {
  id: string;
  name: string;
  position: string;
  school: string;
  year: string;
  avatar?: string;
  timeAgo: string;
  hasInterview?: boolean;
  interviewTime?: string;
}

interface Column {
  id: string;
  title: string;
  color: string;
  applications: Application[];
}

const initialData: Column[] = [
  {
    id: 'new',
    title: 'Nouveau',
    color: 'primary-container',
    applications: [
      {
        id: '1',
        name: 'Léa Dubois',
        position: 'Stage Dev Fullstack',
        school: 'Epitech',
        year: '5ème année',
        avatar: getAvatarUrl('Léa Dubois'),
        timeAgo: 'Il y a 2h',
      },
      {
        id: '2',
        name: 'Marc Klein',
        position: 'UX/UI Design',
        school: 'Gobelins',
        year: 'Master 1',
        timeAgo: 'Hier',
      },
    ],
  },
  {
    id: 'progress',
    title: 'En cours',
    color: 'tertiary-container',
    applications: [
      {
        id: '3',
        name: 'Thomas Leroy',
        position: 'Data Analyst',
        school: 'Polytechnique',
        year: 'M2',
        avatar: getAvatarUrl('Thomas Leroy'),
        hasInterview: true,
        interviewTime: 'Entretien 14h',
        timeAgo: '',
      },
    ],
  },
  {
    id: 'accepted',
    title: 'Accepté',
    color: 'secondary',
    applications: [],
  },
  {
    id: 'rejected',
    title: 'Refusé',
    color: 'error',
    applications: [
      {
        id: '4',
        name: 'Sophie Petit',
        position: 'Stage Dev Fullstack',
        school: 'Non retenue',
        year: '',
        timeAgo: '',
      },
    ],
  },
];

export default function KanbanBoard() {
  const [columns, setColumns] = useState<Column[]>(initialData);
  const [draggedItem, setDraggedItem] = useState<{
    columnId: string;
    applicationId: string;
  } | null>(null);

  const handleDragStart = (columnId: string, applicationId: string) => {
    setDraggedItem({ columnId, applicationId });
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const handleDrop = (targetColumnId: string) => {
    if (!draggedItem) return;

    const sourceColumn = columns.find((col) => col.id === draggedItem.columnId);
    const targetColumn = columns.find((col) => col.id === targetColumnId);

    if (!sourceColumn || !targetColumn || sourceColumn.id === targetColumn.id) {
      setDraggedItem(null);
      return;
    }

    const application = sourceColumn.applications.find(
      (app) => app.id === draggedItem.applicationId
    );

    if (!application) {
      setDraggedItem(null);
      return;
    }

    // Remove from source
    const newSourceApplications = sourceColumn.applications.filter(
      (app) => app.id !== draggedItem.applicationId
    );

    // Add to target
    const newTargetApplications = [...targetColumn.applications, application];

    // Update state
    setColumns((prevColumns) =>
      prevColumns.map((col) => {
        if (col.id === sourceColumn.id) {
          return { ...col, applications: newSourceApplications };
        }
        if (col.id === targetColumn.id) {
          return { ...col, applications: newTargetApplications };
        }
        return col;
      })
    );

    toast.success(`Candidature déplacée vers "${targetColumn.title}"`, {
      duration: 2000,
    });

    setDraggedItem(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="flex gap-5 overflow-x-auto pb-8 snap-x snap-mandatory"
      style={{ scrollSnapType: 'x mandatory' }}
    >
      {columns.map((column, index) => (
        <KanbanColumn
          key={column.id}
          column={column}
          index={index}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDrop={handleDrop}
          isDragging={draggedItem?.columnId === column.id}
        />
      ))}
    </motion.div>
  );
}
