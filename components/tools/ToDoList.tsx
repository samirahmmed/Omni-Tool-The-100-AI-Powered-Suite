import React, { useState } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useUndoableState } from '../../hooks/useUndoableState';
import { Icons } from '../Icons';

interface Task {
    id: number;
    text: string;
    completed: boolean;
}

export const ToDoList: React.FC = () => {
    const [savedTasks, setSavedTasks] = useLocalStorage<Task[]>('omnitool-todolist', []);
    const { state: tasks, setState: setTasks, undo, redo, canUndo, canRedo } = useUndoableState<Task[]>(savedTasks);
    const [input, setInput] = useState('');
    
    React.useEffect(() => {
        setSavedTasks(tasks);
    }, [tasks, setSavedTasks]);

    const handleAddTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;
        const newTask: Task = {
            id: Date.now(),
            text: input.trim(),
            completed: false,
        };
        setTasks([...tasks, newTask]);
        setInput('');
    };

    const toggleTask = (id: number) => {
        setTasks(tasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        ));
    };

    const deleteTask = (id: number) => {
        setTasks(tasks.filter(task => task.id !== id));
    };

    const clearCompleted = () => {
        if(window.confirm("Are you sure you want to clear all completed tasks?")) {
            setTasks(tasks.filter(task => !task.completed));
        }
    }

    const clearAll = () => {
        if(window.confirm("Are you sure you want to delete all tasks? This action is permanent.")) {
            setTasks([]);
        }
    }

    return (
        <div className="max-h-[65vh] flex flex-col">
            <form onSubmit={handleAddTask} className="flex gap-2 mb-4">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Add a new task..."
                    className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-4 text-white focus:outline-none"
                />
                <button
                    type="submit"
                    className="bg-[var(--primary-color)] text-black font-bold p-2 rounded-lg hover:bg-[var(--secondary-color)] transition-all"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="5" y2="19"></line><line x1="5" x2="19" y1="12" y2="12"></line></svg>
                </button>
            </form>
             <div className="flex justify-between items-center mb-2">
                 <div className="flex items-center gap-2">
                     <button onClick={undo} disabled={!canUndo} className="p-1 rounded-full hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed" title="Undo (Ctrl+Z)">
                        <Icons.RotateCcw className="w-5 h-5" />
                    </button>
                    <button onClick={redo} disabled={!canRedo} className="p-1 rounded-full hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed" title="Redo (Ctrl+Y)">
                        <Icons.RotateCcw className="w-5 h-5 transform scale-x-[-1]" />
                    </button>
                 </div>
                 <div className="flex items-center gap-2">
                    <button onClick={clearCompleted} className="text-sm text-yellow-400 hover:text-yellow-300 disabled:opacity-50" disabled={!tasks.some(t => t.completed)}>Clear Completed</button>
                    <button onClick={clearAll} className="text-sm text-red-400 hover:text-red-300 disabled:opacity-50" disabled={tasks.length === 0}>Clear All</button>
                 </div>
            </div>
            <div className="flex-grow overflow-y-auto pr-2 space-y-2">
                {tasks.length > 0 ? tasks.map(task => (
                    <div key={task.id} className="flex items-center gap-3 bg-black/20 p-3 rounded-lg border border-white/10">
                        <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={() => toggleTask(task.id)}
                            className="hidden"
                            id={`task-${task.id}`}
                        />
                        <label htmlFor={`task-${task.id}`} className="flex items-center gap-3 cursor-pointer flex-grow">
                            <div className={`w-6 h-6 border-2 rounded flex-shrink-0 flex items-center justify-center ${task.completed ? 'neon-border bg-[var(--primary-color)]' : 'border-gray-500'}`}>
                                {task.completed && <svg viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>}
                            </div>
                            <span className={`flex-grow ${task.completed ? 'line-through text-gray-500' : 'text-white'}`}>
                                {task.text}
                            </span>
                        </label>
                        <button onClick={() => deleteTask(task.id)} className="p-1 text-red-500 hover:text-red-400">
                           <Icons.X className="w-5 h-5"/>
                        </button>
                    </div>
                )) : (
                    <div className="text-center text-gray-500 py-8">
                        No tasks yet. Add one above!
                    </div>
                )}
            </div>
        </div>
    );
};