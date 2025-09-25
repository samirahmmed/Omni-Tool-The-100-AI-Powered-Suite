import React from 'react';
import { Category } from '../types';

interface CategoryFiltersProps {
    categories: (Category | 'All')[];
    selectedCategory: Category | 'All';
    onSelectCategory: (category: Category | 'All') => void;
}

export const CategoryFilters: React.FC<CategoryFiltersProps> = ({ categories, selectedCategory, onSelectCategory }) => {
    return (
        <div className="category-filter-container overflow-x-auto whitespace-nowrap -mx-4 px-4 pb-4">
            <div className="inline-flex gap-2">
                {categories.map(category => (
                    <button
                        key={category}
                        onClick={() => onSelectCategory(category)}
                        className={`px-4 py-2 rounded-full border-2 transition-colors text-sm font-semibold ${
                            selectedCategory === category
                                ? 'neon-border bg-[var(--primary-color)] text-black'
                                : 'border-gray-600/50 text-gray-300 hover:border-[var(--primary-color)] hover:text-white'
                        }`}
                    >
                        {category}
                    </button>
                ))}
            </div>
        </div>
    );
};