"use client";

import { useEffect, useState } from "react";
import quizStore from "@/app/mp/store/quizStore";
import { useChatbotStore } from "../../store/chatbotStore";
import CustomMarkdown from "../global/ReactMarkdown";
import { quizResultHandler } from "../../mpHandler/quizHandler";

const InlineQuiz = ({ sessionId }: { sessionId: string | undefined }) => {
    const { quiz, quiz_id, setShowQuiz, setTotalScore, resetQuiz } = quizStore();
    const {
        quizCurrentQuestion,
        quizSelectedAnswers,
        setQuizCurrentQuestion,
        setQuizSelectedAnswers,
        resetQuizState
    } = useChatbotStore();

    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [score, setScore] = useState(0);
    const [showResult, setShowResult] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [analysisMessage, setAnalysisMessage] = useState("");

    // Load saved answer for current question
    useEffect(() => {
        setSelectedAnswer(quizSelectedAnswers[quizCurrentQuestion] || null);
    }, [quizCurrentQuestion, quizSelectedAnswers]);

    // Initialize quiz state
    useEffect(() => {
        if (quiz.length > 0 && quizSelectedAnswers.length === 0) {
            setQuizSelectedAnswers(Array(quiz.length).fill(null));
        }
    }, [quiz, quizSelectedAnswers.length, setQuizSelectedAnswers]);

    // Handle quiz completion
    useEffect(() => {
        if (showResult) {
            const submitQuizResults = async () => {
                setIsSubmitting(true);
                try {
                    const newQuiz = {
                        conversation_id: sessionId,
                        quiz_id: quiz_id,
                        user_answers: quizSelectedAnswers,
                    };

                    await quizResultHandler(newQuiz);
                    setAnalysisMessage("PathAI will provide you a detailed analysis now.");

                    setTimeout(() => {
                        setAnalysisMessage("");
                        handleQuizComplete();
                    }, 3000);
                } catch (error) {
                    console.error("Error submitting quiz:", error);
                    setAnalysisMessage("Failed to submit quiz results. Please try again.");
                } finally {
                    setIsSubmitting(false);
                }
            };

            submitQuizResults();
        }
    }, [showResult, quiz_id, quizSelectedAnswers, sessionId]);

    // Add beforeunload warning
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            e.preventDefault();
            e.returnValue = "You have an active quiz. Your progress may be lost if you leave.";
            return "You have an active quiz. Your progress may be lost if you leave.";
        };

        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, []);

    const handleQuizComplete = () => {
        resetQuiz(); // Reset quiz store
        resetQuizState(); // Reset chatbot state (returns to chat mode)
        setScore(0);
        setShowResult(false);
        setAnalysisMessage("");
    };

    const handleNextQuestion = () => {
        // Update the selectedAnswers array with current selection
        const updatedAnswers = [...quizSelectedAnswers];
        updatedAnswers[quizCurrentQuestion] = selectedAnswer;
        setQuizSelectedAnswers(updatedAnswers);

        // Check if answer is correct and update score
        if (selectedAnswer === quiz[quizCurrentQuestion].correct_answer) {
            setScore((prev) => prev + 1);
        }

        // Move to next question or show results
        if (quizCurrentQuestion < quiz.length - 1) {
            setQuizCurrentQuestion(quizCurrentQuestion + 1);
        } else {
            setShowResult(true);
            setTotalScore(score + (selectedAnswer === quiz[quizCurrentQuestion].correct_answer ? 1 : 0));
        }
    };

    const handleAnswerSelection = (index: number) => {
        setSelectedAnswer(index);
    };

    if (showResult) {
        return (
            <div className="w-full max-w-xl md:max-w-2xl lg:max-w-3xl mx-auto p-4 pb-32">
                <div className="bg-text-blue/5 rounded-xl shadow-sm border border-text-blue/20 p-6">
                    <div className="text-center">
                        <div className="w-16 h-16 bg-logo-primary rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                        </div>
                        <h2 className="text-2xl font-medium text-gray-800 mb-2">Quiz Completed!</h2>
                        <p className="text-gray-600 mb-4">
                            You scored <span className="font-semibold text-blue-600">{score}</span> out of{" "}
                            <span className="font-semibold">{quiz.length}</span>
                        </p>
                        {isSubmitting && (
                            <div className="text-blue-500 mb-4">
                                <div className="inline-flex items-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Submitting results...
                                </div>
                            </div>
                        )}
                        {analysisMessage && (
                            <div className="p-3 bg-blue-50 text-blue-700 rounded-lg text-sm">
                                {analysisMessage}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    if (!quiz || quiz.length === 0) {
        return null;
    }

    return (
        <div className="w-full max-w-xl md:max-w-2xl lg:max-w-3xl mx-auto p-4 pb-32">
            <div className="overflow-hidden">
                {/* Header */}
                    <h2 className="text-md font-semibold text-gray-800">Question {quizCurrentQuestion + 1}</h2>

                {/* Question Content */}
                <div className="">
                    <div className="mb-6">
                        <CustomMarkdown content={quiz[quizCurrentQuestion].question} />
                    </div>

                    {/* Answer Options */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {quiz[quizCurrentQuestion].options.map((option, index) => (
                            <button
                                key={index}
                                onClick={() => handleAnswerSelection(index)}
                                className={`w-full text-left px-4 py-4 rounded-lg border-2 transition-all duration-200 ${selectedAnswer === index
                                    ? "bg-blue-50 border-blue-500 text-blue-900"
                                    : "bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-800"
                                    } flex items-center space-x-3`}
                            >
                                <div
                                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedAnswer === index
                                        ? "border-blue-500 bg-blue-500"
                                        : "border-gray-300"
                                        }`}
                                >
                                    {selectedAnswer === index && (
                                        <div className="w-2 h-2 bg-white rounded-full"></div>
                                    )}
                                </div>
                                <span className="flex-1">{option}</span>
                            </button>
                        ))}
                    </div>

                    {/* Next Button */}
                    {selectedAnswer !== null && (
                        <div className="flex mt-5 justify-center">
                            <button
                                onClick={handleNextQuestion}
                                className="px-6 py-2 bg-logo-primary text-white rounded-md hover:bg-logo-primary-gradient transition-colors duration-200 flex items-center space-x-1"
                            >
                                <span>{quizCurrentQuestion < quiz.length - 1 ? "Next" : "Finish"}</span>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                                </svg>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default InlineQuiz; 