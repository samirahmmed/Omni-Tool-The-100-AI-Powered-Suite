
import React, { useState, useCallback, useEffect, useContext } from 'react';
import { geminiService } from '../../services/geminiService';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { Button } from './common';
import { ToolContext, ApiKeyContext, LanguageContext } from '../../contexts';
import { useSaveItem } from '../../hooks/useSaveItem';

interface QuizQuestion {
    question: string;
    options: string[];
    answer: string;
}

type QuizTopic = 'General' | 'Capitals' | 'Landmarks' | 'Flags';

export const GeographyQuiz: React.FC = () => {
    const [question, setQuestion] = useState<QuizQuestion | null>(null);
    const [feedback, setFeedback] = useState('');
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [score, setScore] = useLocalStorage('omnitool-quiz-score', { correct: 0, total: 0 });
    const [topic, setTopic] = useLocalStorage<QuizTopic>('omnitool-quiz-topic', 'General');
    const tool = useContext(ToolContext);
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);
    const { saveItem } = useSaveItem();

    const fetchQuestion = useCallback(async () => {
        setIsLoading(true);
        setFeedback('');
        setQuestion(null);
        setSelectedAnswer(null);

        if (!apiKey) {
            setFeedback('Please set your Gemini API key in Settings to play the quiz.');
            setIsLoading(false);
            return;
        }

        let topicPrompt = "about countries, capitals, landmarks, or natural wonders";
        if (topic === 'Capitals') topicPrompt = "about country capitals";
        if (topic === 'Landmarks') topicPrompt = "about famous landmarks";
        if (topic === 'Flags') topicPrompt = "about identifying a country from its flag description";

        try {
            const prompt = `
                Generate a single, multiple-choice geography quiz question with four options.
                The question should be ${topicPrompt}.
                The question and all options must be in ${language}.
                Format the response as a JSON object with these exact keys: "question", "options" (an array of 4 strings), and "answer" (the correct string from the options).
                Do not include any other text or markdown formatting.
            `;
            const result = await geminiService.generateContent(apiKey, prompt);
            const jsonResult = JSON.parse(result);
            // Basic validation
            if (jsonResult.question && jsonResult.options && jsonResult.answer) {
                 setQuestion({ ...jsonResult, options: jsonResult.options.sort(() => Math.random() - 0.5) }); // Shuffle options
            } else {
                 throw new Error("Invalid format received from AI");
            }
        } catch (e) {
            setFeedback('Failed to load a new question. Please try again.');
        } finally {
            setIsLoading(false);
        }
    }, [topic, apiKey, language]);

    useEffect(() => {
        fetchQuestion();
    }, [fetchQuestion, topic, language]);

    const handleAnswer = (option: string) => {
        if (!question || selectedAnswer) return;

        setSelectedAnswer(option);
        setScore(s => ({...s, total: s.total + 1}));

        if (option === question.answer) {
            setFeedback('Correct! Well done.');
            setScore(s => ({...s, correct: s.correct + 1}));
        } else {
            setFeedback(`Sorry, the correct answer was ${question.answer}.`);
        }
    };

    const handleSaveQuestion = () => {
        if (tool && question) {
            const content = `Q: ${question.question}\nOptions: ${question.options.join(', ')}\nA: ${question.answer}`;
            saveItem(tool.id, content);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center bg-black/20 p-2 rounded-lg">
                <select value={topic} onChange={e => setTopic(e.target.value as QuizTopic)} className="bg-transparent border-0 text-white focus:outline-none">
                    {(['General', 'Capitals', 'Landmarks', 'Flags'] as QuizTopic[]).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <div className="font-roboto-mono neon-text">Score: {score.correct} / {score.total}</div>
            </div>

            {isLoading && <div className="text-center py-10">Loading new question...</div>}
            
            {question && !isLoading && (
                <div className="space-y-4 text-center">
                    <h3 className="text-xl text-white">{question.question}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {question.options.map(option => {
                            const isCorrect = option === question.answer;
                            const isSelected = option === selectedAnswer;
                            let buttonClass = 'bg-[var(--primary-color)]/80 text-black';
                            if (selectedAnswer) {
                                if (isCorrect) buttonClass = '!bg-green-600 text-white';
                                else if (isSelected) buttonClass = '!bg-red-600 text-white';
                                else buttonClass = 'bg-gray-700 text-gray-400';
                            }
                            return (
                                <Button key={option} className={`text-base !py-3 !transition-all ${buttonClass}`} onClick={() => handleAnswer(option)} disabled={!!selectedAnswer}>
                                    {option}
                                </Button>
                            )
                        })}
                    </div>
                </div>
            )}
            
            {feedback && (
                <div className="space-y-2 text-center animate-fade-in-up">
                    <p className="text-lg font-bold">{feedback}</p>
                    <div className="flex gap-2 justify-center">
                        <Button onClick={fetchQuestion} disabled={isLoading} className="!w-auto">
                            {isLoading ? 'Loading...' : 'Next Question'}
                        </Button>
                        <Button onClick={handleSaveQuestion} disabled={!question} className="!w-auto !bg-white/10 text-white">
                            Save Question
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};