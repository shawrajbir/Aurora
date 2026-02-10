'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

type Question = {
    id: number;
    question: string;
    options: string[];
    correctAnswer: number;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    explanation: string;
};

const QUIZ_QUESTIONS: Question[] = [
    {
        id: 1,
        question: "What does 'Bull Market' mean?",
        options: [
            "Market prices are falling",
            "Market prices are rising",
            "Market is closed",
            "Market has no movement"
        ],
        correctAnswer: 1,
        difficulty: 'beginner',
        explanation: "A Bull Market refers to a market condition where prices are rising or expected to rise. Bulls push upward with their horns!"
    },
    {
        id: 2,
        question: "What is a 'Stop Loss' order?",
        options: [
            "An order to buy more stocks",
            "An automatic sell order to limit losses",
            "An order to stop trading",
            "A bonus from the broker"
        ],
        correctAnswer: 1,
        difficulty: 'beginner',
        explanation: "A Stop Loss is a protective order that automatically sells your position when the price drops to a certain level, limiting your potential losses."
    },
    {
        id: 3,
        question: "What does P/E ratio stand for?",
        options: [
            "Profit/Equity",
            "Price/Earnings",
            "Portfolio/Expense",
            "Premium/Exchange"
        ],
        correctAnswer: 1,
        difficulty: 'intermediate',
        explanation: "P/E (Price-to-Earnings) ratio measures a company's stock price relative to its earnings per share. It helps determine if a stock is overvalued or undervalued."
    },
    {
        id: 4,
        question: "What is 'Diversification' in investing?",
        options: [
            "Buying only one type of stock",
            "Spreading investments across different assets",
            "Selling all stocks at once",
            "Trading only in one sector"
        ],
        correctAnswer: 1,
        difficulty: 'beginner',
        explanation: "Diversification means spreading your investments across different assets to reduce risk. Don't put all your eggs in one basket!"
    },
    {
        id: 5,
        question: "What does RSI (Relative Strength Index) measure?",
        options: [
            "Company revenue strength",
            "Stock price momentum and overbought/oversold conditions",
            "Risk per share",
            "Return on stock investment"
        ],
        correctAnswer: 1,
        difficulty: 'intermediate',
        explanation: "RSI is a momentum indicator that measures the speed and magnitude of price changes. Values above 70 suggest overbought, below 30 suggest oversold."
    },
    {
        id: 6,
        question: "What is a 'Call Option'?",
        options: [
            "A phone call to your broker",
            "The right to buy a stock at a specific price",
            "The right to sell a stock at a specific price",
            "A margin call from the broker"
        ],
        correctAnswer: 1,
        difficulty: 'advanced',
        explanation: "A Call Option gives you the right (but not obligation) to BUY a stock at a predetermined price within a specific time period."
    },
    {
        id: 7,
        question: "What does 'Liquidity' mean in trading?",
        options: [
            "Amount of water in the market",
            "How easily an asset can be bought or sold",
            "The profit margin",
            "The trading volume"
        ],
        correctAnswer: 1,
        difficulty: 'intermediate',
        explanation: "Liquidity refers to how quickly and easily you can buy or sell an asset without significantly affecting its price. High liquidity = easy to trade."
    },
    {
        id: 8,
        question: "What is 'Market Capitalization'?",
        options: [
            "The capital city of the market",
            "Total value of a company's outstanding shares",
            "Maximum trading limit",
            "Broker's commission cap"
        ],
        correctAnswer: 1,
        difficulty: 'beginner',
        explanation: "Market Cap = Stock Price × Total Outstanding Shares. It represents the total value of a company in the stock market."
    },
    {
        id: 9,
        question: "What is 'Leverage' in trading?",
        options: [
            "Using borrowed money to increase potential returns",
            "A type of stock",
            "A trading platform",
            "A market indicator"
        ],
        correctAnswer: 0,
        difficulty: 'advanced',
        explanation: "Leverage allows you to control a larger position with less capital by borrowing money. It amplifies both gains AND losses - use with extreme caution!"
    },
    {
        id: 10,
        question: "What does 'Volume' indicate in stock trading?",
        options: [
            "The sound level of the trading floor",
            "Number of shares traded in a period",
            "The size of the company",
            "The stock price range"
        ],
        correctAnswer: 1,
        difficulty: 'beginner',
        explanation: "Volume shows the number of shares traded during a specific period. High volume often confirms the strength of a price movement."
    }
];

export default function QuizPage() {
    const router = useRouter();
    const { user, updateUser } = useAuth();
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [score, setScore] = useState(0);
    const [showExplanation, setShowExplanation] = useState(false);
    const [quizComplete, setQuizComplete] = useState(false);
    const [answers, setAnswers] = useState<boolean[]>([]);

    const question = QUIZ_QUESTIONS[currentQuestion];
    const progress = ((currentQuestion + 1) / QUIZ_QUESTIONS.length) * 100;

    const handleAnswer = (answerIndex: number) => {
        if (selectedAnswer !== null) return; // Already answered

        setSelectedAnswer(answerIndex);
        const isCorrect = answerIndex === question.correctAnswer;

        if (isCorrect) {
            setScore(score + 1);
        }

        setAnswers([...answers, isCorrect]);
        setShowExplanation(true);
    };

    const handleNext = () => {
        if (currentQuestion < QUIZ_QUESTIONS.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
            setSelectedAnswer(null);
            setShowExplanation(false);
        } else {
            completeQuiz();
        }
    };

    const completeQuiz = () => {
        const percentage = (score / QUIZ_QUESTIONS.length) * 100;
        let level: string;

        if (percentage >= 80) {
            level = 'experienced';
        } else if (percentage >= 50) {
            level = 'intermediate';
        } else {
            level = 'beginner';
        }

        // Update user experience level
        if (user) {
            updateUser({ experience: level });
        }

        setQuizComplete(true);
    };

    const getResultMessage = () => {
        const percentage = (score / QUIZ_QUESTIONS.length) * 100;

        if (percentage >= 80) {
            return {
                title: "Expert Trader! 🚀",
                message: "You have advanced knowledge of trading concepts. You're ready for professional-grade tools!",
                level: "Experienced",
                color: "from-green-500 to-emerald-600"
            };
        } else if (percentage >= 50) {
            return {
                title: "Intermediate Trader 📈",
                message: "You have a solid foundation! Keep learning to master advanced strategies.",
                level: "Intermediate",
                color: "from-cyan-500 to-blue-600"
            };
        } else {
            return {
                title: "Beginner Trader 🌱",
                message: "Great start! We recommend exploring our tutorials to build your trading knowledge.",
                level: "Beginner",
                color: "from-amber-500 to-orange-600"
            };
        }
    };

    if (quizComplete) {
        const result = getResultMessage();

        return (
            <main className="min-h-screen bg-[#020617] text-white pt-24 pb-12 px-6 flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-2xl w-full"
                >
                    <div className="bg-slate-900/40 backdrop-blur-3xl border border-white/10 rounded-[3rem] p-12 text-center shadow-2xl">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2, type: "spring" }}
                            className="w-32 h-32 mx-auto mb-8 rounded-full bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border-4 border-cyan-500/30 flex items-center justify-center"
                        >
                            <div className="text-6xl font-black text-cyan-400">{score}/{QUIZ_QUESTIONS.length}</div>
                        </motion.div>

                        <h1 className={`text-5xl font-black mb-4 bg-gradient-to-r ${result.color} bg-clip-text text-transparent`}>
                            {result.title}
                        </h1>

                        <p className="text-xl text-slate-300 mb-8 leading-relaxed">
                            {result.message}
                        </p>

                        <div className="bg-white/5 rounded-2xl p-6 mb-10 border border-white/10">
                            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Your Level</div>
                            <div className={`text-3xl font-black bg-gradient-to-r ${result.color} bg-clip-text text-transparent`}>
                                {result.level}
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button
                                onClick={() => router.push('/learn')}
                                className="px-8 py-4 bg-white/5 border border-white/10 text-white text-xs font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-white/10 transition-all duration-500 backdrop-blur-3xl hover:border-cyan-400/50"
                            >
                                Learn More
                            </button>
                            <button
                                onClick={() => router.push('/dashboard')}
                                className="group relative px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-black uppercase tracking-[0.2em] rounded-2xl transition-all duration-500 hover:scale-105 shadow-[0_20px_60px_-15px_rgba(6,182,212,0.4)] overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                                <span className="relative z-10">Start Trading</span>
                            </button>
                        </div>
                    </div>
                </motion.div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#020617] text-white pt-24 pb-12 px-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-5xl font-black mb-4 bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
                        Trading Knowledge Quiz
                    </h1>
                    <p className="text-slate-400 text-lg">
                        Test your trading knowledge and discover your skill level
                    </p>
                </div>

                {/* Progress Bar */}
                <div className="mb-12">
                    <div className="flex justify-between items-center mb-3">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                            Question {currentQuestion + 1} of {QUIZ_QUESTIONS.length}
                        </span>
                        <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">
                            {Math.round(progress)}% Complete
                        </span>
                    </div>
                    <div className="h-3 bg-slate-900 rounded-full overflow-hidden border border-white/10">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full"
                            transition={{ duration: 0.5 }}
                        />
                    </div>
                </div>

                {/* Question Card */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentQuestion}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        className="bg-slate-900/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-10 shadow-2xl"
                    >
                        {/* Difficulty Badge */}
                        <div className="flex justify-between items-start mb-8">
                            <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${question.difficulty === 'beginner' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                                    question.difficulty === 'intermediate' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' :
                                        'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                }`}>
                                {question.difficulty}
                            </span>
                            <div className="text-right">
                                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Score</div>
                                <div className="text-2xl font-black text-cyan-400">{score}/{currentQuestion}</div>
                            </div>
                        </div>

                        {/* Question */}
                        <h2 className="text-3xl font-black mb-10 leading-tight text-white">
                            {question.question}
                        </h2>

                        {/* Options */}
                        <div className="space-y-4 mb-8">
                            {question.options.map((option, index) => {
                                const isSelected = selectedAnswer === index;
                                const isCorrect = index === question.correctAnswer;
                                const showResult = selectedAnswer !== null;

                                return (
                                    <motion.button
                                        key={index}
                                        whileHover={selectedAnswer === null ? { scale: 1.02, x: 5 } : {}}
                                        whileTap={selectedAnswer === null ? { scale: 0.98 } : {}}
                                        onClick={() => handleAnswer(index)}
                                        disabled={selectedAnswer !== null}
                                        className={`w-full text-left p-6 rounded-2xl font-bold transition-all duration-300 border-2 ${showResult && isCorrect
                                                ? 'bg-green-500/10 border-green-500 text-green-400'
                                                : showResult && isSelected && !isCorrect
                                                    ? 'bg-rose-500/10 border-rose-500 text-rose-400'
                                                    : isSelected
                                                        ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400'
                                                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
                                            } ${selectedAnswer !== null ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm ${showResult && isCorrect
                                                    ? 'bg-green-500 text-white'
                                                    : showResult && isSelected && !isCorrect
                                                        ? 'bg-rose-500 text-white'
                                                        : 'bg-white/10 text-slate-400'
                                                }`}>
                                                {showResult && isCorrect ? '✓' : showResult && isSelected ? '✗' : String.fromCharCode(65 + index)}
                                            </div>
                                            <span className="flex-1">{option}</span>
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </div>

                        {/* Explanation */}
                        <AnimatePresence>
                            {showExplanation && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="bg-cyan-500/5 border border-cyan-500/20 rounded-2xl p-6 mb-8 overflow-hidden"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center flex-shrink-0">
                                            <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                                            </svg>
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-black text-cyan-400 uppercase tracking-widest mb-2">Explanation</div>
                                            <p className="text-sm text-slate-300 leading-relaxed">{question.explanation}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Next Button */}
                        {selectedAnswer !== null && (
                            <motion.button
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                onClick={handleNext}
                                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all duration-500 hover:scale-[1.02] shadow-[0_20px_60px_-15px_rgba(6,182,212,0.4)]"
                            >
                                {currentQuestion < QUIZ_QUESTIONS.length - 1 ? 'Next Question →' : 'See Results'}
                            </motion.button>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </main>
    );
}
