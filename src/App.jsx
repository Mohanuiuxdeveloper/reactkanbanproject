import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import Header from './components/Header';
import Board from './components/Board';
import TaskFormModal from './components/TaskFormModal';


function metrics(tasks) {
  const done = tasks.filter(task => task.status === 'Done').length;
  return { total: tasks.length, done, active: tasks.filter(task => task.status === 'In Progress').length, high: tasks.filter(task => task.priority === 'High' && task.status !== 'Done').length, completion: tasks.length ? Math.round(done / tasks.length * 100) : 0 };
}

function csvCell(value) {
  let text = String(value ?? '');
  if (/^[\s]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

function exportBoard(tasks) {
  const rows = [['Title', 'Description', 'Priority', 'Status', 'Created At'], ...tasks.map(task => [task.title, task.description, task.priority, task.status, task.createdAt])];
  const file = new Blob([rows.map(row => row.map(csvCell).join(',')).join('\r\n')], {type:'text/csv;charset=utf-8'});
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'kanban-board.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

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
      const matchesSearch = (task.title + ' ' + (task.description || '')).toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
      return matchesSearch && matchesPriority;
    });
  }, [tasks, searchTerm, priorityFilter]);

  const summary = useMemo(() => metrics(tasks), [tasks]);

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
        <section aria-labelledby="overview-title" className="pt-6 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 id="overview-title" className="text-xl font-bold text-gray-900 dark:text-white">Workflow overview</h2>
              <p className="text-sm text-gray-600 dark:text-gray-300">All board tasks · {filteredTasks.length} visible after filters</p>
            </div>
            <button onClick={() => exportBoard(filteredTasks)} className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-400">Export visible tasks (CSV)</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[['Total tasks', summary.total], ['In progress', summary.active], ['Completed', summary.done], ['Open high priority', summary.high]].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
                <p className="text-sm text-gray-600 dark:text-gray-300">{label}</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
            <div className="flex justify-between text-sm font-semibold text-gray-800 dark:text-gray-200"><span>Completion rate</span><span>{summary.completion}%</span></div>
            <progress className="w-full h-3 mt-2 accent-indigo-600" aria-label="Task completion" max={100} value={summary.completion} />
          </div>
        </section>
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