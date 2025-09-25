
import React, { useState, useContext } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Button, Input, ResultBox } from './common';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { ToolContext, ApiKeyContext, LanguageContext } from '../../contexts';
import { useSaveItem } from '../../hooks/useSaveItem';
import { useUndoableState } from '../../hooks/useUndoableState';

interface Exercise {
    name: string;
    sets: number;
    reps: string;
}

interface DayPlan {
    day: string;
    focus: string;
    exercises: Exercise[];
}

interface WorkoutPlan {
    days: DayPlan[];
}

const SelectInput: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; options: string[] }> = ({ label, options, ...props }) => (
    <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <select {...props} className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none">
            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
    </div>
);

export const WorkoutPlanner: React.FC = () => {
    const { state: goal, setState: setGoal } = useUndoableState('3-day beginner full body workout');
    const [level, setLevel] = useLocalStorage('omnitool-workout-level', 'Beginner');
    const [days, setDays] = useLocalStorage('omnitool-workout-days', '3');
    const [equipment, setEquipment] = useLocalStorage('omnitool-workout-equip', 'Bodyweight only');
    
    const [plan, setPlan] = useState<WorkoutPlan | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const tool = useContext(ToolContext);
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);
    const { saveItem } = useSaveItem();

    const handleGenerate = async () => {
        if (!goal.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to generate a workout plan.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setPlan(null);
        try {
            const ai = new GoogleGenAI({ apiKey });
            const prompt = `Create a workout plan with the following parameters. All text values in the JSON response (day, focus, name) should be in ${language}:
- Main Goal: ${goal}
- Fitness Level: ${level}
- Days per week: ${days}
- Available Equipment: ${equipment}`;

            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                           days: {
                               type: Type.ARRAY,
                               items: {
                                   type: Type.OBJECT,
                                   properties: {
                                       day: { type: Type.STRING, description: "e.g., Day 1, Monday" },
                                       focus: { type: Type.STRING, description: "e.g., Full Body, Upper Body" },
                                       exercises: {
                                           type: Type.ARRAY,
                                           items: {
                                               type: Type.OBJECT,
                                               properties: {
                                                   name: { type: Type.STRING },
                                                   sets: { type: Type.INTEGER },
                                                   reps: { type: Type.STRING, description: "e.g., 10-12, 8-10" }
                                               }
                                           }
                                       }
                                   }
                               }
                           }
                        }
                    }
                }
            });

            const jsonResult = JSON.parse(response.text);
            setPlan(jsonResult);

        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };
    
    const formatPlanForSave = (planToSave: WorkoutPlan): string => {
        let content = `Workout Plan: ${goal}\n\n`;
        planToSave.days.forEach(day => {
            content += `**${day.day}: ${day.focus}**\n`;
            day.exercises.forEach(ex => {
                content += `- ${ex.name}: ${ex.sets} sets of ${ex.reps} reps\n`;
            });
            content += '\n';
        });
        return content;
    };

    const handleSave = () => {
        if (tool && plan) {
            saveItem(tool.id, formatPlanForSave(plan));
        }
    };

    return (
        <div className="space-y-4">
            <Input value={goal} onChange={e => setGoal(e.target.value)} placeholder="e.g., build muscle, lose weight" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <SelectInput label="Fitness Level" options={['Beginner', 'Intermediate', 'Advanced']} value={level} onChange={e => setLevel(e.target.value)} />
                <SelectInput label="Days per Week" options={['2', '3', '4', '5']} value={days} onChange={e => setDays(e.target.value)} />
                <SelectInput label="Equipment" options={['Bodyweight only', 'Dumbbells', 'Full Gym']} value={equipment} onChange={e => setEquipment(e.target.value)} />
            </div>
            <Button onClick={handleGenerate} disabled={isLoading}>{isLoading ? 'Generating...' : 'Generate Plan'}</Button>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            
            <ResultBox className="min-h-[15rem]" copyText={plan ? formatPlanForSave(plan) : undefined} onSave={plan ? handleSave : undefined}>
                {isLoading && <p>Generating your custom plan...</p>}
                {plan && (
                    <div className="space-y-4 text-left">
                        {plan.days.map((day, index) => (
                             <details key={index} open className="group">
                                <summary className="font-bold text-lg cursor-pointer text-[var(--primary-color)] list-none group-open:mb-2">{day.day}: {day.focus}</summary>
                                <ul className="list-disc pl-5 space-y-1">
                                    {day.exercises.map((ex, exIndex) => (
                                        <li key={exIndex}>{ex.name}: {ex.sets} sets of {ex.reps} reps</li>
                                    ))}
                                </ul>
                             </details>
                        ))}
                    </div>
                )}
            </ResultBox>
        </div>
    );
};