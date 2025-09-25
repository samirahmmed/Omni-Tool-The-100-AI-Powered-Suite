import React, { useState } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { Icons } from '../Icons';

interface Habit {
    id: number;
    text: string;
    completed: boolean[]; // Array for 7 days
}

const getWeekStart = () => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(today.setDate(diff));
};

export const HabitTracker: React.FC = () => {
    const [habits, setHabits] = useLocalStorage<Habit[]>('omnitool-habittracker', []);
    const [input, setInput] = useState('');
    const weekStart = getWeekStart();
    const weekDays = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + i);
        return date.toLocaleDateString('en-US', { weekday: 'short' }).charAt(0);
    });

    const handleAddHabit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;
        const newHabit: Habit = {
            id: Date.now(),
            text: input.trim(),
            completed: Array(7).fill(false),
        };
        setHabits([...habits, newHabit]);
        setInput('');
    };

    const toggleDay = (habitId: number, dayIndex: number) => {
        setHabits(habits.map(habit => 
            habit.id === habitId 
                ? { ...habit, completed: habit.completed.map((c, i) => i === dayIndex ? !c : c) }
                : habit
        ));
    };

    const deleteHabit = (id: number) => {
        if (window.confirm("Are you sure you want to delete this habit?")) {
            setHabits(habits.filter(habit => habit.id !== id));
        }
    };

    return (
         <div className="max-h-[65vh] flex flex-col">
            <form onSubmit={handleAddHabit} className="flex gap-2 mb-4">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Add a new habit..."
                    className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-4 text-white focus:outline-none"
                    aria-label="New habit name"
                />
                <button type="submit" className="bg-[var(--primary-color)] text-black font-bold p-2 rounded-lg hover:bg-[var(--secondary-color)] transition-all" aria-label="Add new habit">Add</button>
            </form>
            <div className="flex-grow overflow-y-auto pr-2 space-y-3">
                 <div className="grid grid-cols-[1fr_auto] gap-2 sticky top-0 bg-[var(--bg-color)] py-2">
                    <div className="text-gray-400 font-bold pl-10">Habit</div>
                    <div className="grid grid-cols-7 gap-2 w-[224px] text-center">
                        {weekDays.map((day, i) => <div key={i} className="text-gray-400 font-bold" aria-hidden="true">{day}</div>)}
                    </div>
                </div>
                {habits.length > 0 ? habits.map(habit => (
                    <div key={habit.id} className="grid grid-cols-[1fr_auto] gap-2 items-center bg-black/20 p-2 rounded-lg border border-white/10">
                        <div className="flex items-center gap-2">
                             <button onClick={() => deleteHabit(habit.id)} className="p-1 text-red-500 hover:text-red-400 flex-shrink-0" aria-label={`Delete habit: ${habit.text}`}>
                                <Icons.X className="w-4 h-4"/>
                            </button>
                            <span className="text-white truncate">{habit.text}</span>
                        </div>
                        <div className="grid grid-cols-7 gap-2 w-[224px]">
                            {habit.completed.map((isDone, i) => (
                                <button key={i} onClick={() => toggleDay(habit.id, i)} className={`w-8 h-8 rounded-lg border-2 transition-colors ${isDone ? 'bg-[var(--primary-color)] neon-border' : 'bg-white/10 border-gray-600'}`} aria-label={`Mark habit ${habit.text} as ${isDone ? 'not done' : 'done'} for ${weekDays[i]}`}></button>
                            ))}
                        </div>
                    </div>
                )) : (
                     <div className="text-center text-gray-500 py-8">
                        Track your first habit to get started.
                    </div>
                )}
            </div>
        </div>
    );
};
