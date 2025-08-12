import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import Header from './components/Header';
import Board from './components/Board';
import TaskFormModal from './components/TaskFormModal';

const App = () => {
  // Default tasks
  const defaultTasks = [
    {
      id: '1',
      title: 'Setup Project Repository',
      description: 'Initialize Git repository, setup project structure, and configure development environment.',
      priority: 'High',
      status: 'Done',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
    },
    {
      id: '2',
      title: 'Design Database Schema',
      description: 'Create comprehensive database design with proper relationships and indexes for optimal performance.',
      priority: 'High',
      status: 'In Progress',
      createdAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: '3',
      title: 'Implement User Authentication',
      description: 'Build secure login/logout functionality with JWT tokens and password hashing.',
      priority: 'Medium',
      status: 'To Do',
      createdAt: new Date().toISOString()
    },
    {
      id: '4',
      title: 'Write Unit Tests',
      description: 'Create comprehensive test suite covering all major components and edge cases.',
      priority: 'Medium',
      status: 'To Do',
      createdAt: new Date(Date.now() - 43200000).toISOString()
    },
    {
      id: '5',
      title: 'Update Documentation',
      description: 'Review and update API documentation, add code comments, and create user guides.',
      priority: 'Low',
      status: 'Done',
      createdAt: new Date(Date.now() - 172800000).toISOString()
    }
  ];

  const [tasks, setTasks] = useLocalStorage('kanban_tasks', defaultTasks);
  const [theme, setTheme] = useLocalStorage('kanban_theme', 'light');
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Apply theme to document
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
      return matchesSearch && matchesPriority;
    });
  }, [tasks, searchTerm, priorityFilter]);

  const handleAddTask = useCallback(() => {
    setEditingTask(null);
    setIsModalOpen(true);
  }, []);

  const handleEditTask = useCallback((task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  }, []);

  const handleSaveTask = useCallback((taskData) => {
    setTasks(prevTasks => {
      const existingTaskIndex = prevTasks.findIndex(t => t.id === taskData.id);
      if (existingTaskIndex !== -1) {
        const updated = [...prevTasks];
        updated[existingTaskIndex] = taskData;
        return updated;
      } else {
        return [...prevTasks, taskData];
      }
    });
  }, [setTasks]);

  const handleDeleteTask = useCallback((taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
    }
  }, [setTasks]);

  const handleMoveTask = useCallback((taskId, newStatus) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === taskId ? { ...task, status: newStatus } : task
      )
    );
  }, [setTasks]);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingTask(null);
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors">
      <Header
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
        onAddTask={handleAddTask}
        theme={theme}
        toggleTheme={toggleTheme}
      />
      
      <main className="max-w-7xl mx-auto px-4 pb-8">
        <Board
          tasks={filteredTasks}
          onEdit={handleEditTask}
          onDelete={handleDeleteTask}
          onMoveTask={handleMoveTask}
        />
      </main>

      <TaskFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveTask}
        task={editingTask}
      />
    </div>
  );
};

export default App;