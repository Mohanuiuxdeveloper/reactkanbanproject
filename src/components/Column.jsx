import React, { useState, useCallback, memo } from 'react';
import TaskCard from './TaskCard';

const Column = memo(({ title, tasks, onDrop, onDragOver, onEdit, onDelete, onDragStart, onDragEnd, draggedTask }) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    onDragOver();
    setIsDragOver(true);
  }, [onDragOver]);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    onDrop();
    setIsDragOver(false);
  }, [onDrop]);

  return (
    <div
      className={`bg-gray-50 dark:bg-gray-900 rounded-lg p-4 min-h-[500px] transition-all ${
        isDragOver ? 'bg-blue-50 dark:bg-blue-900/20 border-2 border-dashed border-blue-300' : ''
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <h2 className="font-bold text-lg text-gray-800 dark:text-white mb-4 flex items-center justify-between">
        {title}
        <span className="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full text-sm font-medium">
          {tasks.length}
        </span>
      </h2>
      <div className="space-y-3">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onEdit={onEdit}
            onDelete={onDelete}
            isDragging={draggedTask?.id === task.id}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
          />
        ))}
      </div>
    </div>
  );
});

export default Column;