import React from 'react';
import { Tool, Category, Theme } from './types';
import { Calculator } from './components/tools/Calculator';
import { Translator } from './components/tools/Translator';
import { Notes } from './components/tools/Notes';
import { AiAssistant } from './components/tools/AiAssistant';
import { QrCodeGenerator } from './components/tools/QrCodeGenerator';
import { AiResearcher, Ocr, TextSummarizer, StoryGenerator, RegexTester, Base64Converter, CountdownTimer, PasswordAuditor, DiffChecker } from './components/tools/ComingSoon';
import { Icons } from './components/Icons';
import { UnitConverter } from './components/tools/UnitConverter';
import { PasswordGenerator } from './components/tools/PasswordGenerator';
import { WordCounter } from './components/tools/WordCounter';
import { BmiCalculator } from './components/tools/BmiCalculator';
import { JsonFormatter } from './components/tools/JsonFormatter';
import { ColorPicker } from './components/tools/ColorPicker';
import { Timer } from './components/tools/Timer';
import { TipCalculator } from './components/tools/TipCalculator';
import { LoanCalculator } from './components/tools/LoanCalculator';
import { CaseConverter } from './components/tools/CaseConverter';
import { ToDoList } from './components/tools/ToDoList';
import { PomodoroTimer } from './components/tools/PomodoroTimer';
import { AgeCalculator } from './components/tools/AgeCalculator';
import { DateCalculator } from './components/tools/DateCalculator';
import { MemeGenerator } from './components/tools/MemeGenerator';
import { HabitTracker } from './components/tools/HabitTracker';
import { ImageResizer } from './components/tools/ImageResizer';
import { DiceRoller } from './components/tools/DiceRoller';
import { CoinFlip } from './components/tools/CoinFlip';
import { LoremIpsumGenerator } from './components/tools/LoremIpsumGenerator';
import { UrlEncoderDecoder } from './components/tools/UrlEncoderDecoder';
import { MarkdownEditor } from './components/tools/MarkdownEditor';
import { InterestCalculator } from './components/tools/InterestCalculator';
import { TimezoneConverter } from './components/tools/TimezoneConverter';
import { TextSorter } from './components/tools/TextSorter';
import { WorkoutPlanner } from './components/tools/WorkoutPlanner';
import { Flashcards } from './components/tools/Flashcards';
import { BudgetPlanner } from './components/tools/BudgetPlanner';
import { Dictionary } from './components/tools/Dictionary';
import { RomanNumeralConverter } from './components/tools/RomanNumeralConverter';
import { SavingsCalculator } from './components/tools/SavingsCalculator';
import { RandomNumberGenerator } from './components/tools/RandomNumberGenerator';
import { WorldClock } from './components/tools/WorldClock';
import { CsvViewer } from './components/tools/CsvViewer';
import { PaletteGenerator } from './components/tools/PaletteGenerator';
import { MeditationTimer } from './components/tools/MeditationTimer';
import { GeographyQuiz } from './components/tools/GeographyQuiz';
import { MortgageCalculator } from './components/tools/MortgageCalculator';
import { CodeFormatter } from './components/tools/CodeFormatter';
import { SentimentAnalysis } from './components/tools/SentimentAnalysis';
import { InvoiceGenerator } from './components/tools/InvoiceGenerator';
import { RecipeFinder } from './components/tools/RecipeFinder';
import { DreamInterpreter } from './components/tools/DreamInterpreter';
import { PoemGenerator } from './components/tools/PoemGenerator';
import { CodeExplainer } from './components/tools/CodeExplainer';
import { TravelItineraryPlanner } from './components/tools/TravelItineraryPlanner';
import { GiftIdeaGenerator } from './components/tools/GiftIdeaGenerator';
import { BodyFatCalculator } from './components/tools/BodyFatCalculator';
import { IdealWeightCalculator } from './components/tools/IdealWeightCalculator';
import { SystemInfo } from './components/tools/SystemInfo';

// Newly Implemented Tools
import { SleepCycleCalculator } from './components/tools/SleepCycleCalculator';
import { MacroCalculator } from './components/tools/MacroCalculator';
import { FactOfTheDay } from './components/tools/FactOfTheDay';
import { CountryInformation } from './components/tools/CountryInformation';
import { VatGstCalculator } from './components/tools/VatGstCalculator';
import { SalaryCalculator } from './components/tools/SalaryCalculator';
import { FontPreviewer } from './components/tools/FontPreviewer';
import { BrailleTranslator } from './components/tools/BrailleTranslator';
import { InvestmentCalculator } from './components/tools/InvestmentCalculator';
import { NetWorthCalculator } from './components/tools/NetWorthCalculator';
import { BarcodeScanner } from './components/tools/BarcodeScanner';
import { MorseCodeTranslator } from './components/tools/MorseCodeTranslator';
import { LogoGenerator } from './components/tools/LogoGenerator';
import { PeriodicTable } from './components/tools/PeriodicTable';
import { BinaryConverter } from './components/tools/BinaryConverter';

// 10 More new tools
import { IconLibrary } from './components/tools/IconLibrary';
import { Ruler } from './components/tools/Ruler';
import { Protractor } from './components/tools/Protractor';
import { SvgViewer } from './components/tools/SvgViewer';
import { ColorContrastChecker } from './components/tools/ColorContrastChecker';
import { SoundLevelMeter } from './components/tools/SoundLevelMeter';
import { HashGenerator } from './components/tools/HashGenerator';
import { ImageToBase64 } from './components/tools/ImageToBase64';
import { KeyEventTester } from './components/tools/KeyEventTester';
import { UrlParser } from './components/tools/UrlParser';
import { AppIconGenerator } from './components/tools/AppIconGenerator';
import { 
    TextEncodingConverter, JsonToCsvConverter, ImageColorExtractor, TextRepeater, TimeDurationCalculator, TallyCounter, 
    VoiceMemo, ImageFilters, ColorBlender, CaesarCipher, UuidGenerator, GlowTextGenerator, GradientGenerator, 
    Playground, ShortcutsCheatsheet, AspectRatioCalculator, CreditCardValidator, StringReverser, AsciiArtGenerator, 
    QuoteOfTheDay, GifFinder, YoutubeSearch
} from './components/tools/NewTools';
import { Collections } from './components/tools/Collections';


export const DEFAULT_THEME: Theme = {
    primaryColor: '#00ffff',
    secondaryColor: '#ff00ff',
    font: 'font-inter',
    amoled: false,
};

export const TOOL_CATEGORIES: (Category | 'All')[] = [
    'All',
    'AI',
    'Creative',
    'Education',
    'Finance',
    'Health',
    'Productivity',
    'Utilities',
];

export const LANGUAGES = ['English', 'Bengali', 'Spanish', 'French', 'German', 'Japanese', 'Chinese', 'Russian', 'Arabic', 'Hindi', 'Portuguese', 'Indonesian', 'Italian', 'Korean'];

export const GOOGLE_FONTS = [
    'Roboto', 'Lato', 'Open Sans', 'Montserrat', 'Oswald', 'Raleway', 'Poppins', 'Nunito', 'Impact',
    'Merriweather', 'Playfair Display', 'Bebas Neue', 'Source Code Pro', 'Ubuntu', 'Lobster', 'Pacifico', 'Zilla Slab'
];

export const COLORS = {
  Reds: ["#f44336", "#e53935", "#d32f2f", "#c62828", "#b71c1c", "#ef5350", "#e57373", "#ef9a9a", "#ffcdd2", "#ffebee"],
  Pinks: ["#e91e63", "#d81b60", "#c2185b", "#ad1457", "#880e4f", "#ec407a", "#f06292", "#f48fb1", "#f8bbd0", "#fce4ec"],
  Purples: ["#9c27b0", "#8e24aa", "#7b1fa2", "#6a1b9a", "#4a148c", "#ab47bc", "#ba68c8", "#ce93d8", "#e1bee7", "#f3e5f5"],
  "Deep Purples": ["#673ab7", "#5e35b1", "#512da8", "#4527a0", "#311b92", "#7e57c2", "#9575cd", "#b39ddb", "#d1c4e9", "#ede7f6"],
  Indigos: ["#3f51b5", "#3949ab", "#303f9f", "#283593", "#1a237e", "#5c6bc0", "#7986cb", "#9fa8da", "#c5cae9", "#e8eaf6"],
  Blues: ["#2196f3", "#1e88e5", "#1976d2", "#1565c0", "#0d47a1", "#42a5f5", "#64b5f6", "#90caf9", "#bbdefb", "#e3f2fd"],
  "Light Blues": ["#03a9f4", "#039be5", "#0288d1", "#0277bd", "#01579b", "#29b6f6", "#4fc3f7", "#81d4fa", "#b3e5fc", "#e1f5fe"],
  Cyans: ["#00bcd4", "#00acc1", "#0097a7", "#00838f", "#006064", "#26c6da", "#4dd0e1", "#80deea", "#b2ebf2", "#e0f7fa"],
  Teals: ["#009688", "#00897b", "#00796b", "#00695c", "#004d40", "#26a69a", "#4db6ac", "#80cbc4", "#b2dfdb", "#e0f2f1"],
  Greens: ["#4caf50", "#43a047", "#388e3c", "#2e7d32", "#1b5e20", "#66bb6a", "#81c784", "#a5d6a7", "#c8e6c9", "#e8f5e9"],
  "Light Greens": ["#8bc34a", "#7cb342", "#689f38", "#558b2f", "#33691e", "#9ccc65", "#aed581", "#c5e1a5", "#dcedc8", "#f1f8e9"],
  Limes: ["#cddc39", "#c0ca33", "#afb42b", "#9e9d24", "#827717", "#d4e157", "#dce775", "#e6ee9c", "#f0f4c3", "#f9fbe7"],
  Yellows: ["#ffeb3b", "#fdd835", "#fbc02d", "#f9a825", "#f57f17", "#ffee58", "#fff176", "#fff59d", "#fff9c4", "#fffde7"],
  Ambers: ["#ffc107", "#ffb300", "#ffa000", "#ff8f00", "#ff6f00", "#ffca28", "#ffd54f", "#ffe082", "#ffecb3", "#fff8e1"],
  Oranges: ["#ff9800", "#fb8c00", "#f57c00", "#ef6c00", "#e65100", "#ffa726", "#ffb74d", "#ffcc80", "#ffe0b2", "#fff3e0"],
  "Deep Oranges": ["#ff5722", "#f4511e", "#e64a19", "#d84315", "#bf360c", "#ff7043", "#ff8a65", "#ffab91", "#ffccbc", "#fbe9e7"],
  Browns: ["#795548", "#6d4c41", "#5d4037", "#4e342e", "#3e2723", "#8d6e63", "#a1887f", "#bcaaa4", "#d7ccc8", "#efebe9"],
  "Blue Greys": ["#607d8b", "#546e7a", "#455a64", "#37474f", "#263238", "#78909c", "#90a4ae", "#b0bec5", "#cfd8dc", "#eceff1"],
  Grays: ["#9e9e9e", "#757575", "#616161", "#424242", "#212121", "#bdbdbd", "#e0e0e0", "#f5f5f5", "#ffffff", "#000000"],
};


export const ALL_TOOLS: Tool[] = [
    // AI
    { id: 'ai-assistant', name: 'AI Assistant', description: 'Chat with a powerful AI assistant', icon: Icons.Bot, category: 'AI', component: AiAssistant, requiresApiKey: true },
    { id: 'ai-researcher', name: 'AI Researcher', description: 'Get up-to-date answers from the web', icon: Icons.Globe, category: 'AI', component: AiResearcher, requiresApiKey: true },
    { id: 'translator', name: 'Translator', description: 'Translate text between languages', icon: Icons.Languages, category: 'AI', component: Translator, requiresApiKey: true },
    { id: 'doc-scanner', name: 'Image to Text (OCR)', description: 'Extract text from images', icon: Icons.Scan, category: 'AI', component: Ocr, requiresApiKey: true },
    { id: 'story-generator', name: 'AI Story Generator', description: 'Create stories from a prompt', icon: Icons.BookOpen, category: 'AI', component: StoryGenerator, requiresApiKey: true },
    { id: 'text-summarizer', name: 'Text Summarizer', description: 'Summarize long texts with AI', icon: Icons.FileText, category: 'AI', component: TextSummarizer, requiresApiKey: true },
    { id: 'sentiment-analysis', name: 'Sentiment Analysis', description: 'Analyze the tone of a text', category: 'AI', icon: Icons.Smile, component: SentimentAnalysis, requiresApiKey: true },
    { id: 'recipe-finder', name: 'Recipe Finder', description: 'Find recipes by ingredients', icon: Icons.BookOpen, category: 'AI', component: RecipeFinder, requiresApiKey: true },
    { id: 'dream-interpreter', name: 'Dream Interpreter', description: 'Uncover the meaning of dreams', icon: Icons.Bot, category: 'AI', component: DreamInterpreter, requiresApiKey: true },
    { id: 'poem-generator', name: 'Poem Generator', description: 'Create poetry from a prompt', icon: Icons.BookOpen, category: 'AI', component: PoemGenerator, requiresApiKey: true },
    { id: 'code-explainer', name: 'Code Explainer', description: 'Get explanations for code', icon: Icons.Braces, category: 'AI', component: CodeExplainer, requiresApiKey: true },
    { id: 'travel-planner', name: 'Travel Itinerary Planner', description: 'Plan your next vacation', icon: Icons.Globe, category: 'AI', component: TravelItineraryPlanner, requiresApiKey: true },
    { id: 'gift-ideas', name: 'Gift Idea Generator', description: 'Find the perfect gift', icon: Icons.Box, category: 'AI', component: GiftIdeaGenerator, requiresApiKey: true },
    { id: 'logo-generator', name: 'Logo Generator', description: 'Create logos with AI', icon: Icons.Palette, category: 'AI', component: LogoGenerator, requiresApiKey: true },
    { id: 'braille-translator', name: 'Braille Translator', description: 'Translate text to Braille', icon: Icons.Languages, category: 'AI', component: BrailleTranslator, requiresApiKey: true },
    { id: 'quote-of-the-day', name: 'Quote of the Day', description: 'Get an inspiring quote from AI', icon: Icons.Quote, category: 'AI', component: QuoteOfTheDay, requiresApiKey: true },

    
    // Productivity
    { id: 'collections', name: 'Collections', description: 'View your saved items from other tools', icon: Icons.Archive, category: 'Productivity', component: Collections },
    { id: 'notes', name: 'Notes', description: 'Quickly jot down notes and ideas', icon: Icons.Notebook, category: 'Productivity', component: Notes },
    { id: 'json-formatter', name: 'JSON Formatter', description: 'Format and validate JSON', icon: Icons.Braces, category: 'Productivity', component: JsonFormatter },
    { id: 'word-counter', name: 'Word Counter', description: 'Count words and characters in text', icon: Icons.FileText, category: 'Productivity', component: WordCounter },
    { id: 'pomodoro-timer', name: 'Pomodoro Timer', description: 'Boost productivity with timers', icon: Icons.Timer, category: 'Productivity', component: PomodoroTimer },
    { id: 'markdown-editor', name: 'Markdown Editor', description: 'Write and preview Markdown', icon: Icons.FileText, category: 'Productivity', component: MarkdownEditor },
    { id: 'base64-converter', name: 'Base64 Converter', description: 'Encode/decode Base64 strings', icon: Icons.Braces, category: 'Productivity', component: Base64Converter },
    { id: 'regex-tester', name: 'Regex Tester', description: 'Test regular expressions', icon: Icons.FileSearch, category: 'Productivity', component: RegexTester },
    { id: 'diff-checker', name: 'Diff Checker', description: 'Compare two pieces of text', icon: Icons.FileDiff, category: 'Productivity', component: DiffChecker },
    { id: 'text-case-converter', name: 'Case Converter', description: 'Change text to UPPER, lower, etc.', icon: Icons.FileText, category: 'Productivity', component: CaseConverter },
    { id: 'lorem-ipsum-generator', name: 'Lorem Ipsum Generator', description: 'Generate placeholder text', icon: Icons.FileText, category: 'Productivity', component: LoremIpsumGenerator },
    { id: 'csv-viewer', name: 'CSV Viewer', description: 'View CSV files in a table', icon: Icons.FileCsv, category: 'Productivity', component: CsvViewer },
    { id: 'to-do-list', name: 'To-Do List', description: 'Track your daily tasks', icon: Icons.CheckSquare, category: 'Productivity', component: ToDoList },
    { id: 'habit-tracker', name: 'Habit Tracker', description: 'Build and track new habits', icon: Icons.CheckSquare, category: 'Productivity', component: HabitTracker },
    { id: 'text-sorter', name: 'Text Sorter', description: 'Sort lines of text alphabetically or by length.', category: 'Productivity', icon: Icons.FileText, component: TextSorter },
    { id: 'url-encoder-decoder', name: 'URL Encoder/Decoder', description: 'Encode or decode URLs and text for web use.', category: 'Productivity', icon: Icons.Link, component: UrlEncoderDecoder },
    { id: 'code-formatter', name: 'Code Formatter', description: 'Format code snippets', category: 'Productivity', icon: Icons.Braces, component: CodeFormatter, requiresApiKey: true },
    { id: 'image-to-base64', name: 'Image to Base64', description: 'Convert images to Base64 strings.', category: 'Productivity', icon: Icons.FileImage, component: ImageToBase64 },
    { id: 'json-to-csv', name: 'JSON to CSV Converter', description: 'Convert JSON arrays to CSV format', icon: Icons.FileSpreadsheet, category: 'Productivity', component: JsonToCsvConverter },
    { id: 'time-duration-calculator', name: 'Time Duration Calculator', description: 'Calculate the difference between two times', icon: Icons.Clock, category: 'Productivity', component: TimeDurationCalculator },
    { id: 'tally-counter', name: 'Tally Counter', description: 'A simple counter to keep track of anything', icon: Icons.PlusSquare, category: 'Productivity', component: TallyCounter },
    { id: 'uuid-generator', name: 'UUID Generator', description: 'Generate universally unique identifiers', icon: Icons.Hash, category: 'Productivity', component: UuidGenerator },
    { id: 'shortcuts-cheatsheet', name: 'Shortcuts Cheatsheet', description: 'View keyboard shortcuts for popular apps', icon: Icons.BookMarked, category: 'Productivity', component: ShortcutsCheatsheet },
    { id: 'credit-card-validator', name: 'Credit Card Validator', description: 'Validate credit card numbers with Luhn algorithm', icon: Icons.CreditCard, category: 'Productivity', component: CreditCardValidator },
    
    // Utilities
    { id: 'hash-generator', name: 'Hash Generator', description: 'Generate cryptographic hashes (MD5, SHA).', category: 'Utilities', icon: Icons.Lock, component: HashGenerator },
    { id: 'key-event-tester', name: 'Keyboard Event Tester', description: 'Inspect JavaScript keyboard events.', category: 'Utilities', icon: Icons.Keyboard, component: KeyEventTester },
    { id: 'url-parser', name: 'URL Parser', description: 'Break down a URL into its components.', category: 'Utilities', icon: Icons.Link, component: UrlParser },
    { id: 'calculator', name: 'Scientific Calculator', description: 'Perform basic and scientific calculations', icon: Icons.Calculator, category: 'Utilities', component: Calculator },
    { id: 'qr-generator', name: 'QR Code Generator', description: 'Create QR codes for URLs and text', icon: Icons.QrCode, category: 'Utilities', component: QrCodeGenerator },
    { id: 'unit-converter', name: 'Unit Converter', description: 'Convert various units of measurement', icon: Icons.Scale, category: 'Utilities', component: UnitConverter },
    { id: 'timer', name: 'Timer & Stopwatch', description: 'Set timers and stopwatches', icon: Icons.Timer, category: 'Utilities', component: Timer },
    { id: 'password-generator', name: 'Password Generator', description: 'Create strong, secure passwords', icon: Icons.Key, category: 'Utilities', component: PasswordGenerator },
    { id: 'password-auditor', name: 'Password Auditor', description: 'Check password strength', icon: Icons.Key, category: 'Utilities', component: PasswordAuditor },
    { id: 'random-number-generator', name: 'Random Number Generator', description: 'Generate random numbers', icon: Icons.Calculator, category: 'Utilities', component: RandomNumberGenerator },
    { id: 'countdown-timer', name: 'Countdown Timer', description: 'Countdown to a specific date', icon: Icons.Timer, category: 'Utilities', component: CountdownTimer },
    { id: 'world-clock', name: 'World Clock', description: 'Check times across the globe', icon: Icons.Globe, category: 'Utilities', component: WorldClock },
    { id: 'timezone-converter', name: 'Timezone Converter', description: 'Convert times between zones', icon: Icons.Globe, category: 'Utilities', component: TimezoneConverter },
    { id: 'age-calculator', name: 'Age Calculator', description: 'Calculate age from birth date', icon: Icons.Calendar, category: 'Utilities', component: AgeCalculator },
    { id: 'date-calculator', name: 'Date Calculator', description: 'Add/subtract days from a date', icon: Icons.Calendar, category: 'Utilities', component: DateCalculator },
    { id: 'coin-flip', name: 'Coin Flip', description: 'Flip a virtual coin.', category: 'Utilities', icon: Icons.Circle, component: CoinFlip },
    { id: 'dice-roller', name: 'Dice Roller', description: 'Roll virtual dice.', category: 'Utilities', icon: Icons.Dice, component: DiceRoller },
    { id: 'barcode-scanner', name: 'Barcode Scanner', description: 'Scan barcodes with your camera', icon: Icons.Camera, category: 'Utilities', component: BarcodeScanner },
    { id: 'morse-code-translator', name: 'Morse Code Translator', description: 'Translate text to/from Morse code', icon: Icons.Languages, category: 'Utilities', component: MorseCodeTranslator },
    { id: 'binary-converter', name: 'Binary Converter', description: 'Convert text to binary and back', icon: Icons.Braces, category: 'Utilities', component: BinaryConverter },
    { id: 'system-info', name: 'System Info', description: 'View browser and system details', icon: Icons.Settings, category: 'Utilities', component: SystemInfo },
    { id: 'ruler', name: 'On-Screen Ruler', description: 'Measure pixels on your screen.', category: 'Utilities', icon: Icons.Scale, component: Ruler },
    { id: 'protractor', name: 'On-Screen Protractor', description: 'Measure angles on your screen.', category: 'Utilities', icon: Icons.Compass, component: Protractor },
    { id: 'sound-level-meter', name: 'Sound Level Meter', description: 'Measure sound levels with your microphone.', category: 'Utilities', icon: Icons.Mic, component: SoundLevelMeter },
    { id: 'color-contrast-checker', name: 'Color Contrast Checker', description: 'Check color contrast for accessibility (WCAG).', category: 'Utilities', icon: Icons.Palette, component: ColorContrastChecker },
    { id: 'text-encoding-converter', name: 'Text Encoding Converter', description: 'Convert text between different encodings', icon: Icons.ArrowRightLeft, category: 'Utilities', component: TextEncodingConverter },
    { id: 'caesar-cipher', name: 'Caesar Cipher', description: 'Encrypt/decrypt text with a simple cipher', icon: Icons.RotateCcw, category: 'Utilities', component: CaesarCipher },
    { id: 'string-reverser', name: 'String Reverser', description: 'Reverse any piece of text', icon: Icons.FlipHorizontal, category: 'Utilities', component: StringReverser },
    { id: 'aspect-ratio-calculator', name: 'Aspect Ratio Calculator', description: 'Calculate dimensions with a fixed aspect ratio', icon: Icons.Ratio, category: 'Utilities', component: AspectRatioCalculator },
    
    // Creative
    { id: 'gif-finder', name: 'GIF Finder', description: 'Search for animated GIFs', icon: Icons.Film, category: 'Creative', component: GifFinder, requiresApiKey: true },
    { id: 'youtube-search', name: 'YouTube Search', description: 'Find and watch YouTube videos', icon: Icons.Youtube, category: 'Creative', component: YoutubeSearch, requiresApiKey: true },
    { id: 'image-resizer', name: 'Image Resizer', description: 'Resize images online', icon: Icons.FileImage, category: 'Creative', component: ImageResizer },
    { id: 'meme-generator', name: 'Meme Generator', description: 'Create memes from images', icon: Icons.FileImage, category: 'Creative', component: MemeGenerator },
    { id: 'palette-generator', name: 'Palette Generator', description: 'Create color palettes', icon: Icons.Palette, category: 'Creative', component: PaletteGenerator },
    { id: 'font-previewer', name: 'Font Previewer', description: 'Test different font styles', icon: Icons.Type, category: 'Creative', component: FontPreviewer },
    { id: 'color-picker', name: 'Color Picker', description: 'Pick colors and get their codes', icon: Icons.Palette, category: 'Creative', component: ColorPicker },
    { id: 'icon-library', name: 'Icon Library', description: 'Browse and search available icons.', category: 'Creative', icon: Icons.Grid, component: IconLibrary },
    { id: 'svg-viewer', name: 'SVG Viewer', description: 'View and test SVG code snippets.', category: 'Creative', icon: Icons.FileImage, component: SvgViewer },
    { id: 'app-icon-generator', name: 'App Icon Generator', description: 'Generate a futuristic icon for the app with AI', icon: Icons.Palette, category: 'Creative', component: AppIconGenerator, requiresApiKey: true },
    { id: 'image-color-extractor', name: 'Image Color Extractor', description: 'Extract a color palette from an image', icon: Icons.Pipette, category: 'Creative', component: ImageColorExtractor },
    { id: 'voice-memo', name: 'Voice Memo', description: 'Record and download short audio notes', icon: Icons.Voicemail, category: 'Creative', component: VoiceMemo },
    { id: 'image-filters', name: 'Image Filters', description: 'Apply basic filters to your images', icon: Icons.Wand, category: 'Creative', component: ImageFilters },
    { id: 'color-blender', name: 'Color Blender', description: 'Mix two colors together', icon: Icons.Blend, category: 'Creative', component: ColorBlender },
    { id: 'glow-text-generator', name: 'Glow Text Generator', description: 'Create CSS for glowing text effects', icon: Icons.Sparkles, category: 'Creative', component: GlowTextGenerator },
    { id: 'gradient-generator', name: 'Gradient Generator', description: 'Create and preview CSS gradients', icon: Icons.Paintbrush, category: 'Creative', component: GradientGenerator },
    { id: 'html-playground', name: 'HTML/CSS/JS Playground', description: 'A simple live editor for web snippets', icon: Icons.Codepen, category: 'Creative', component: Playground },
    { id: 'ascii-art-generator', name: 'ASCII Art Generator', description: 'Convert images into ASCII art', icon: Icons.FileJson2, category: 'Creative', component: AsciiArtGenerator },
    
    // Finance
    { id: 'tip-calculator', name: 'Tip Calculator', description: 'Calculate tips and split bills', icon: Icons.DollarSign, category: 'Finance', component: TipCalculator },
    { id: 'loan-calculator', name: 'Loan Calculator', description: 'Calculate loan payments', icon: Icons.DollarSign, category: 'Finance', component: LoanCalculator },
    { id: 'interest-calculator', name: 'Interest Calculator', description: 'Calculate simple/compound interest', icon: Icons.DollarSign, category: 'Finance', component: InterestCalculator },
    { id: 'savings-calculator', name: 'Savings Calculator', description: 'Plan your savings goals', icon: Icons.PiggyBank, category: 'Finance', component: SavingsCalculator },
    { id: 'budget-planner', name: 'Budget Planner', description: 'Track income and expenses', icon: Icons.CreditCard, category: 'Finance', component: BudgetPlanner },
    { id: 'mortgage-calculator', name: 'Mortgage Calculator', description: 'Estimate mortgage payments', icon: Icons.DollarSign, category: 'Finance', component: MortgageCalculator },
    { id: 'invoice-generator', name: 'Invoice Generator', description: 'Create and print invoices', icon: Icons.FileText, category: 'Finance', component: InvoiceGenerator },
    { id: 'vat-gst-calculator', name: 'VAT/GST Calculator', description: 'Calculate value-added tax', icon: Icons.DollarSign, category: 'Finance', component: VatGstCalculator },
    { id: 'salary-calculator', name: 'Salary Calculator', description: 'Break down your annual salary', icon: Icons.DollarSign, category: 'Finance', component: SalaryCalculator },
    { id: 'investment-calculator', name: 'Investment Calculator', description: 'Project investment growth', icon: Icons.DollarSign, category: 'Finance', component: InvestmentCalculator },
    { id: 'net-worth-calculator', name: 'Net Worth Calculator', description: 'Calculate your net worth', icon: Icons.DollarSign, category: 'Finance', component: NetWorthCalculator },
    
    // Health
    { id: 'bmi-calculator', name: 'BMI Calculator', description: 'Calculate Body Mass Index', icon: Icons.HeartPulse, category: 'Health', component: BmiCalculator },
    { id: 'workout-planner', name: 'Workout Planner', description: 'Generate workout plans with AI', category: 'Health', icon: Icons.Dumbbell, component: WorkoutPlanner, requiresApiKey: true },
    { id: 'meditation-timer', name: 'Meditation Timer', description: 'Timer for meditation sessions', category: 'Health', icon: Icons.Timer, component: MeditationTimer },
    { id: 'body-fat-calculator', name: 'Body Fat Calculator', description: 'Estimate your body fat percentage', icon: Icons.Weight, category: 'Health', component: BodyFatCalculator },
    { id: 'ideal-weight-calculator', name: 'Ideal Weight Calculator', description: 'Calculate your ideal weight', icon: Icons.Weight, category: 'Health', component: IdealWeightCalculator },
    { id: 'sleep-cycle-calculator', name: 'Sleep Cycle Calculator', description: 'Find the best time to wake up', icon: Icons.Timer, category: 'Health', component: SleepCycleCalculator },
    { id: 'macro-calculator', name: 'Macro Calculator', description: 'Calculate your daily macronutrients', icon: Icons.Calculator, category: 'Health', component: MacroCalculator },
    
    // Education
    { id: 'flashcards', name: 'Flashcards', description: 'Create and study flashcards', category: 'Education', icon: Icons.BookCopy, component: Flashcards },
    { id: 'dictionary', name: 'Dictionary', description: 'Look up word definitions', category: 'Education', icon: Icons.BookOpen, component: Dictionary, requiresApiKey: true },
    { id: 'roman-numeral-converter', name: 'Roman Numeral Converter', description: 'Convert numbers to Roman numerals', category: 'Education', icon: Icons.Calculator, component: RomanNumeralConverter },
    { id: 'geography-quiz', name: 'Geography Quiz', description: 'Test your geography knowledge', category: 'Education', icon: Icons.Globe, component: GeographyQuiz, requiresApiKey: true },
    { id: 'fact-of-the-day', name: 'Fact of the Day', description: 'Learn a new fact every day', icon: Icons.BookOpen, category: 'Education', component: FactOfTheDay, requiresApiKey: true },
    { id: 'country-information', name: 'Country Information', description: 'Get quick facts about countries', icon: Icons.Globe, category: 'Education', component: CountryInformation, requiresApiKey: true },
    { id: 'periodic-table', name: 'Periodic Table', description: 'Interactive periodic table', icon: Icons.Atom, category: 'Education', component: PeriodicTable },
    
];