import React, { useState, useCallback, memo } from 'react';
import Column from './Column';

const Board = memo(({ tasks, onEdit, onDelete, onMoveTask }) => {
  const [draggedTask, setDraggedTask] = useState(null);
  const [draggedOverColumn, setDraggedOverColumn] = useState(null);

  const columns = ['To Do', 'In Progress', 'Done'];

  const handleDragStart = useCallback((task) => {
    setDraggedTask(task);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedTask(null);
    setDraggedOverColumn(null);
  }, []);

  const handleDragOver = useCallback((columnId) => {
    setDraggedOverColumn(columnId);
  }, []);

  const handleDrop = useCallback((columnId) => {
    if (draggedTask && draggedTask.status !== columnId) {
      onMoveTask(draggedTask.id, columnId);
    }
  }, [draggedTask, onMoveTask]);

  const getTasksByColumn = useCallback((columnId) => {
    return tasks.filter(task => task.status === columnId);
  }, [tasks]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {columns.map((column) => (
        <Column
          key={column}
          title={column}
          tasks={getTasksByColumn(column)}
          onDrop={() => handleDrop(column)}
          onDragOver={() => handleDragOver(column)}
          onEdit={onEdit}
          onDelete={onDelete}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          draggedTask={draggedTask}
        />
      ))}
    </div>
  );
});

export default Board;