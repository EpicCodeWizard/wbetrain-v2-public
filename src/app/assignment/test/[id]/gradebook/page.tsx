"use client";

import { useState, use, useEffect, useContext, JSX } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { BaseCreatedAssignment, Question, TestCreatedAssignment } from "@/app/api/types";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";

import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Menu, Eye, EyeOff } from "lucide-react";

import { NavbarContext } from "@/lib/NavbarProvider";
import { queryAPI } from "@/lib/utils";
import ReactHtmlParser, { Node } from "react-html-parser";
import Link from "next/link";

function transform(node: Node, index: number) {
    if (node.type === "text") {
        return node.data;
    }
    if (node.type === "tag") {
        const children = node.children?.map((child, i) => transform(child, i)) || [];
        if (node.name === "table") {
            return <Table key={index} {...node.attribs}>{children}</Table>;
        } else if (node.name === "tbody") {
            return <TableBody key={index} {...node.attribs}>{children}</TableBody>;
        } else if (node.name === "tr") {
            return <TableRow key={index} {...node.attribs}>{children}</TableRow>;
        } else if (node.name === "td") {
            return <TableCell key={index} {...node.attribs}>{children}</TableCell>;
        } else if (node.name == "br") {
            return <br key={index} {...node.attribs} />;
        } else if (node.name == "img") {
            // eslint-disable-next-line @next/next/no-img-element
            return <img key={index} {...node.attribs} />; // eslint-disable-line jsx-a11y/alt-text
        }
    }
    return null;
}

export default function TestGradingPage({ params }: { params: Promise<{ id: string }> }): JSX.Element {
    const { id } = use(params);
    const { setShowNavbar } = useContext(NavbarContext);
    const [currentQuestion, setCurrentQuestion] = useState<number>(0);
    const [showOverview, setShowOverview] = useState<boolean>(false);
    const [hiddenAnswers, setHiddenAnswers] = useState<boolean[]>([]);
    const [expandedOptions, setExpandedOptions] = useState<number[][]>([]);
    const [testGradingData, setTestGradingData] = useState<BaseCreatedAssignment & TestCreatedAssignment & { assignedUsersGrades: Record<string, number[]>} | null>();

    setShowNavbar(true);

    useEffect(() => {
        async function main() {
            const testData = (await queryAPI("assignment", "grade", { id })).assignment as (BaseCreatedAssignment & TestCreatedAssignment & { assignedUsersGrades: Record<string, number[]>});
            setHiddenAnswers(testData.questions.map(() => false));
            setExpandedOptions(testData.questions.map(() => []));
            setTestGradingData(testData);
        }
        main();
    }, [id]);

    const [height, setHeight] = useState<number>(0);
    
    useEffect(() => {
        const updateHeight = (): void => {
            const questionElement = document.getElementById("question");
            if (!questionElement) return;
            const question = getComputedStyle(questionElement);
            setHeight(parseFloat(question.height) + parseFloat(question.marginTop) + parseFloat(question.marginBottom));
        };
        updateHeight();
        window.addEventListener("resize", updateHeight);
        return () => window.removeEventListener("resize", updateHeight);
    }, [testGradingData]);

    if (!testGradingData) return <></>;
    
    const currentQ = testGradingData.questions[currentQuestion];

    const getQuestionDifficulty = (question: Question, index: number): { level: string; color: string } => {
        const correctResponses = Object.values(testGradingData.assignedUsersGrades).filter(userAnswers => userAnswers[index] === question.answer.index).length;
        const totalResponses = Object.keys(testGradingData.assignedUsersGrades).length;
        const correctPercentage = totalResponses > 0 ? (correctResponses / totalResponses) * 100 : 0;

        if (correctPercentage >= 80) return { level: "easy", color: "text-green-700 bg-green-100 border-green-300" };
        if (correctPercentage >= 60) return { level: "medium", color: "text-yellow-700 bg-yellow-100 border-yellow-300" };
        return { level: "hard", color: "text-red-700 bg-red-100 border-red-300" };
    };

    const handleQuestionNavigation = (questionIndex: number): void => {
        setCurrentQuestion(questionIndex);
        setShowOverview(false);
    };

    const toggleAnswerVisibility = (questionIndex: number): void => {
        setHiddenAnswers(hiddenAnswers => [...hiddenAnswers.slice(0, questionIndex), !hiddenAnswers[questionIndex], ...hiddenAnswers.slice(questionIndex + 1)]);
    };

    const toggleOptionExpansion = (questionId: number, optionIndex: number): void => {
        setExpandedOptions(expandedOptions => ({...expandedOptions, [questionId]: expandedOptions[questionId].includes(optionIndex) ? expandedOptions[questionId].filter(e => e !== optionIndex) : [...expandedOptions[questionId], optionIndex]}));
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <div className="bg-white border-b px-6 pb-4">
                <div className="max-w-6xl mx-auto flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-semibold">{testGradingData.name} - Gradebook</h1>
                        <div className="flex items-center gap-4 mt-1">
                            <p className="text-sm text-gray-600">Question {currentQuestion + 1} of {testGradingData.questions.length}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button onClick={() => setShowOverview(true)} variant="outline" size="sm">Overview</Button>
                    </div>
                </div>
            </div>
            {(!showOverview) ? (
                <div className="max-w-6xl mx-auto p-6">
                    <div className="grid md:grid-cols-1 gap-6">
                        <div className="md:col-span-1">
                            <Card>
                                <CardContent>
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="flex items-center gap-3">
                                            <h2 className="text-lg font-semibold">Question {currentQuestion+1}</h2>
                                            <Badge variant="outline" className="text-xs">Category: {currentQ.category}</Badge>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button variant="outline" size="sm" onClick={() => toggleAnswerVisibility(currentQuestion)} className="flex items-center gap-2">
                                                {hiddenAnswers[currentQuestion] ? (
                                                    <>
                                                        <Eye className="w-4 h-4" />
                                                        Show Correct Answer
                                                    </>
                                                ) : (
                                                    <>
                                                        <EyeOff className="w-4 h-4" />
                                                        Hide Correct Answer
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="mb-6">
                                        <p className="text-base font-medium leading-relaxed">
                                            {
                                                ReactHtmlParser(currentQ.question.split(". ").slice(1).join(". "), { transform })
                                            }
                                        </p>
                                    </div>
                                    <div className="space-y-3 mb-8">
                                        {currentQ.options.map((option, index) => {
                                            const isCorrect = index === currentQ.answer.index;
                                            const isHidden = hiddenAnswers[currentQuestion];
                                            const responseCount = Object.values(testGradingData.assignedUsersGrades).filter(userAnswers => userAnswers[currentQuestion] === index).length;
                                            const responsePercentage = (responseCount / Object.keys(testGradingData.assignedUsersGrades).length) * 100;
                                            const isExpanded = expandedOptions[currentQuestion].includes(index);
                                            const studentNames = Object.keys(testGradingData.assignedUsersGrades).filter(userName => testGradingData.assignedUsersGrades[userName][currentQuestion] === index);

                                            let buttonClass = "w-full text-left rounded-lg border-2 transition-all relative overflow-hidden";
                                            let circleClass = "w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-medium mt-0.5 relative";

                                            if (isHidden) {
                                                buttonClass += " border-gray-200 bg-white";
                                                circleClass += " border-gray-300";
                                            } else {
                                                if (isCorrect) {
                                                    buttonClass += " border-green-500 bg-green-50 text-green-900";
                                                    circleClass += " border-green-500 bg-green-500 text-white";
                                                } else {
                                                    buttonClass += " border-gray-200 bg-white";
                                                    circleClass += " border-gray-300";
                                                }
                                            }
                                            return (
                                                <div key={index} className={buttonClass}>
                                                    {!isHidden && (
                                                        <div className="absolute inset-0 bg-blue-100 transition-[width] duration-300" style={{ width: `${responsePercentage}%`, height: height + "px", opacity: 0.6 }} />
                                                    )}
                                                    <div>
                                                        <div className="flex items-start gap-3 relative m-4" id="question">
                                                            <div className={circleClass}>{String.fromCharCode(65 + index)}</div>
                                                            <div className="flex-1">
                                                                <span className="leading-relaxed">{option.split(". ").slice(1).join(". ")}</span>
                                                                {!isHidden && (
                                                                    <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                                                                        <span className="font-medium">{responseCount} students</span>
                                                                        <span>({responsePercentage.toFixed(1)}%)</span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            {!isHidden && responseCount > 0 && (
                                                                <Button variant="ghost" size="sm" onClick={() => toggleOptionExpansion(currentQuestion, index)} className="h-8 w-8 p-0 relative">
                                                                    {isExpanded ? (<ChevronUp className="h-4 w-4" />) : (<ChevronDown className="h-4 w-4" />)}
                                                                </Button>
                                                            )}
                                                        </div>
                                                        {!isHidden && isExpanded && studentNames.length > 0 && (
                                                            <div className="border-t border-gray-200 relative pt-3 mb-4 px-4">
                                                                <div className="flex flex-wrap gap-2">
                                                                    {studentNames.map((name, nameIndex) => (
                                                                        <div key={nameIndex} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm border">{name}</div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        {Object.values(testGradingData.assignedUsersGrades).some(userAnswers => userAnswers[currentQuestion] === -1) && !hiddenAnswers[currentQuestion] && (() => {
                                            const isExpanded = expandedOptions[currentQuestion].includes(currentQ.options.length+1);
                                            const unansweredNames = Object.keys(testGradingData.assignedUsersGrades).filter(userName => testGradingData.assignedUsersGrades[userName][currentQuestion] === -1);
                                            return (
                                                <div className="w-full text-left rounded-lg border-2 border-orange-500 bg-orange-50 text-orange-900 relative overflow-hidden">
                                                    <div className="absolute inset-0 bg-orange-200 transition-all duration-300" style={{ width: `${(unansweredNames.length / Object.keys(testGradingData.assignedUsersGrades).length) * 100}%`, height: height + "px", opacity: 0.6 }} />
                                                    <div>
                                                        <div className="flex items-start gap-3 relative m-4" id="question">
                                                            <div className="w-6 h-6 rounded-full border-2 border-orange-500 bg-orange-500 text-white flex items-center justify-center text-sm font-medium mt-0.5">—</div>
                                                            <div className="flex-1">
                                                                <span className="leading-relaxed font-medium">Unanswered</span>
                                                                <div className="flex items-center gap-2 mt-2 text-sm text-orange-700">
                                                                    <span className="font-medium">{unansweredNames.length} students</span>
                                                                    <span>({((unansweredNames.length / Object.keys(testGradingData.assignedUsersGrades).length) * 100).toFixed(1)}%)</span>
                                                                </div>
                                                            </div>
                                                            {unansweredNames.length > 0 && (
                                                                <Button variant="ghost" size="sm" onClick={() => toggleOptionExpansion(currentQuestion, currentQ.options.length+1)} className="h-8 w-8 p-0 relative text-orange-700 hover:text-orange-800">
                                                                    {isExpanded ? (<ChevronUp className="h-4 w-4" />) : (<ChevronDown className="h-4 w-4" />)}
                                                                </Button>
                                                            )}
                                                        </div>
                                                        {isExpanded && unansweredNames.length > 0 && (
                                                            <div className="border-t border-gray-200 relative pt-3 mb-4 px-4">
                                                                <div className="flex flex-wrap gap-2">
                                                                    {unansweredNames.map((name, nameIndex) => (
                                                                        <div key={nameIndex} className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm border border-orange-300">{name}</div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                        {!hiddenAnswers[currentQuestion] && (
                                            <div className="bg-gray-50 p-4 rounded-lg mb-6 text-sm leading-relaxed mt-6">
                                                {currentQ.answer.explanation}
                                                <blockquote className="mt-2 border-l-2 pl-6 italic">
                                                    {((text: string) => {
                                                        const urlRegex = /(http(s)?:\/\/.)?(www\.)?[-a-zA-Z0-9@:%._\+~#=]{2,256}\.[a-z]{2,6}\b([-a-zA-Z0-9@:%_\+.~#?&//=]*)/g;
                                                        const parts: (string | JSX.Element)[] = [];
                                                        let lastIndex = 0;
                                                        let match;
                                                        while ((match = urlRegex.exec(text)) !== null) {
                                                            if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
                                                            const url = match[0];
                                                            parts.push(<a key={match.index} href={`/api/utils/url?dest=` + encodeURIComponent(url)} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 underline">{url}</a>);
                                                            lastIndex = match.index + match[0].length;
                                                        }
                                                        if (lastIndex < text.length) parts.push(text.slice(lastIndex));
                                                        return parts;
                                                    })(currentQ.answer.source)}
                                                </blockquote>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between pt-6 border-t">
                                        <Button variant="outline" onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))} disabled={currentQuestion === 0}>
                                            <ChevronLeft className="w-4 h-4 mr-2" />
                                            Previous
                                        </Button>
                                        <span className="text-sm text-gray-600">{currentQuestion + 1} of {testGradingData.questions.length}</span>
                                        <Button variant="outline" onClick={() => setCurrentQuestion(Math.min(testGradingData.questions.length - 1, currentQuestion + 1))} disabled={currentQuestion === testGradingData.questions.length - 1}>
                                            Next
                                            <ChevronRight className="w-4 h-4 ml-2" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="max-w-6xl mx-auto p-6">
                    <Card>
                        <CardContent>
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold">Test Results Overview</h3>
                            </div>
                            <div className="grid grid-cols-10 gap-2 mb-6">
                                {testGradingData.questions.map((q, index) => {
                                    const difficulty = getQuestionDifficulty(q, index);
                                    return (
                                        <button key={q.id} onClick={() => handleQuestionNavigation(index)} className={`w-10 h-10 rounded-lg text-sm font-medium border-2 transition-colors ${difficulty.color} hover:opacity-80`}>
                                            {index+1}
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="flex items-center gap-6 text-sm">
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
                                    <span>Easy (≥80% correct)</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded"></div>
                                    <span>Medium (60-79% correct)</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 bg-red-100 border border-red-300 rounded"></div>
                                    <span>Hard (&lt;60% correct)</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg py-3 px-4">
                <div className="max-w-6xl mx-auto flex items-center gap-3">
                    <div className="flex-1 overflow-x-auto">
                        <div className="flex items-center gap-2 px-2 py-1">
                            {testGradingData.questions.map((q, index) => {
                                const difficulty = getQuestionDifficulty(q, index);
                                return (
                                    <button key={q.id} onClick={() => { setCurrentQuestion(index); setShowOverview(false); }} className={`min-w-[36px] h-9 rounded-full text-xs font-medium border-2 transition-colors flex items-center justify-center ${currentQuestion === index ? "bg-blue-500 border-blue-500 text-white" : difficulty.color + " hover:opacity-80"}`}>
                                        {index+1}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="shrink-0 bg-gray-700 text-white hover:bg-gray-800 border-gray-700 hover:text-white">
                                <Menu className="w-4 h-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end">
                            <DropdownMenuLabel>Review Options</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <Link href="/gradebook">
                                <DropdownMenuItem>Save and Exit</DropdownMenuItem>
                            </Link>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </div>
    )
}
