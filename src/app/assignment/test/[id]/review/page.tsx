"use client";

import { useState, use, useEffect, useContext, JSX } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { FingerprintVisualizer } from "@/components/ui/fingerprint";

import { ChevronLeft, ChevronRight, Menu, Eye, EyeOff } from "lucide-react";

import { NavbarContext } from "@/lib/NavbarProvider";
import { queryAPI } from "@/lib/utils";
import Link from "next/link";
import FingerprintJS from "@fingerprintjs/fingerprintjs";
import { BaseAssignment, Question, TestAssignment } from "@/app/api/types";
import { usePathname, useRouter } from "next/navigation";
import ReactHtmlParser, { Node } from "react-html-parser";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";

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

export default function TestReviewPage({ params }: { params: Promise<{ id: string }> }): JSX.Element {
    const { id } = use(params);
    const { setShowNavbar } = useContext(NavbarContext);
    const [testReviewData, setTestReviewData] = useState<BaseAssignment & TestAssignment & { assignedByName: string; dueDate: string; isLocked: boolean; questions: Question[] } | null>(null);
    const [currentQuestion, setCurrentQuestion] = useState<number>(0);
    const [showOverview, setShowOverview] = useState<boolean>(false);
    const [hiddenAnswers, setHiddenAnswers] = useState<boolean[]>(new Array(testReviewData ? testReviewData.questions.length : 0).fill(false));
    const [hash, setHash] = useState<string>("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");
    const router = useRouter();
    const pathname = usePathname();

    setShowNavbar(true);

    useEffect(() => {
        const setFp = async (): Promise<void> => {
            const fp = await FingerprintJS.load();
            const { visitorId } = await fp.get();
            setHash(visitorId);
        };
        setFp();
    }, []);
    
    useEffect(() => {
        async function main() {
            const slug = (await queryAPI("assignment", "destination", { id })).slug;
            if (pathname !== slug) router.replace(slug);
            else {
                const testReviewData = (await queryAPI("assignment", "get", { id })).assignment as (BaseAssignment & TestAssignment & { assignedByName: string; dueDate: string; isLocked: boolean; questions: Question[] });
                setHiddenAnswers(new Array(testReviewData.questions.length).fill(false));
                setTestReviewData(testReviewData);
            }
        }
        main();
    }, [id, pathname, router]);

    const getQuestionStatus = (index: number): string => {
        if (testReviewData!.answers[index] === -1) return "unanswered";
        else if (testReviewData!.answers[index] === testReviewData!.questions[index].answer.index) return "correct";
        else return "wrong";
    };

    const handleQuestionNavigation = (questionIndex: number): void => {
        setCurrentQuestion(questionIndex);
        setShowOverview(false);
    };

    const toggleAnswerVisibility = (questionIndex: number): void => {
        setHiddenAnswers(hiddenAnswers => [...hiddenAnswers.slice(0, questionIndex), !hiddenAnswers[questionIndex], ...hiddenAnswers.slice(questionIndex + 1)]);
    };

    if (!testReviewData) return <></>;

    const currentQ = testReviewData!.questions[currentQuestion];

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <div className="bg-white border-b px-6 pb-4">
                <div className="max-w-6xl mx-auto flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-semibold">{testReviewData!.name} - Review</h1>
                        <div className="flex items-center gap-4 mt-1">
                            <p className="text-sm text-gray-600">Question {currentQuestion + 1} of {testReviewData!.questions.length}</p>
                            <Badge variant="outline" className="text-xs">Score: {testReviewData!.pointsEarned}/{testReviewData!.pointsPossible} ({(100*testReviewData!.pointsEarned/testReviewData!.pointsPossible).toFixed(0)}%)</Badge>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button onClick={() => setShowOverview(true)} variant="outline" size="sm">Overview</Button>
                    </div>
                </div>
            </div>
            <div className="bg-white border-b">
                <div className="max-w-6xl mx-auto">
                    <FingerprintVisualizer hash={hash} className="h-1 rounded-none" />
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
                                                        Show Answers
                                                    </>
                                                ) : (
                                                    <>
                                                        <EyeOff className="w-4 h-4" />
                                                        Hide Answers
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
                                            const isCorrect = index === testReviewData!.questions[currentQuestion].answer.index;
                                            const isStudentAnswer = index === testReviewData!.answers[currentQuestion];
                                            const isHidden = hiddenAnswers[currentQuestion];
                                            let buttonClass = "w-full p-4 text-left rounded-lg border-2 transition-all";
                                            let circleClass = "w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-medium mt-0.5";
                                            if (isHidden) {
                                                buttonClass += " border-gray-200 bg-white";
                                                circleClass += " border-gray-300";
                                            } else {
                                                if (isCorrect) {
                                                    buttonClass += " border-green-500 bg-green-50 text-green-900";
                                                    circleClass += " border-green-500 bg-green-500 text-white";
                                                } else if (isStudentAnswer && !isCorrect) {
                                                    buttonClass += " border-red-500 bg-red-50 text-red-900";
                                                    circleClass += " border-red-500 bg-red-500 text-white";
                                                } else {
                                                    buttonClass += " border-gray-200 bg-white";
                                                    circleClass += " border-gray-300";
                                                }
                                            }
                                            return (
                                                <div key={index} className={buttonClass}>
                                                    <div className="flex items-start gap-3">
                                                        <div className={circleClass}>{String.fromCharCode(65 + index)}</div>
                                                        <span className="leading-relaxed">{option.split(". ").slice(1).join(". ")}</span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        {getQuestionStatus(currentQuestion) === "unanswered" && !hiddenAnswers[currentQuestion] && (
                                            <div className="w-full p-4 text-left rounded-lg border-2 transition-all border-orange-500 bg-orange-50 text-orange-900">
                                                <div className="flex items-start gap-3">
                                                    <div className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-medium mt-0.5 border-orange-500 bg-orange-500 text-white">E</div>
                                                    <span className="leading-relaxed">Unanswered</span>
                                                </div>
                                            </div>
                                        )}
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
                                        <span className="text-sm text-gray-600">{currentQuestion + 1} of {testReviewData!.questions.length}</span>
                                        <Button variant="outline" onClick={() => setCurrentQuestion(Math.min(testReviewData!.questions.length - 1, currentQuestion + 1))} disabled={currentQuestion === testReviewData!.questions.length - 1}>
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
                                {testReviewData!.questions.map((_, index) => {
                                    const status = getQuestionStatus(index);
                                    return (
                                        <button key={index} onClick={() => handleQuestionNavigation(index)} className={`w-10 h-10 rounded-lg text-sm font-medium border-2 transition-colors ${status === "correct" ? "bg-green-100 border-green-300 text-green-700 hover:bg-green-200" : status === "wrong" ? "bg-red-100 border-red-300 text-red-700 hover:bg-red-200" : "bg-orange-100 border-orange-300 text-orange-700 hover:bg-orange-200"}`}>
                                            {index+1}
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="flex items-center gap-6 text-sm">
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
                                    <span>Correct</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 bg-red-100 border border-red-300 rounded"></div>
                                    <span>Wrong</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 bg-orange-100 border border-orange-300 rounded"></div>
                                    <span>Unanswered</span>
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
                            {testReviewData!.questions.map((_, index) => {
                                const status = getQuestionStatus(index);
                                return (
                                    <button key={index} onClick={() => { setCurrentQuestion(index); setShowOverview(false); }} className={`min-w-[36px] h-9 rounded-full text-xs font-medium border-2 transition-colors flex items-center justify-center ${currentQuestion === index ? "bg-blue-500 border-blue-500 text-white" : status === "correct" ? "bg-green-100 border-green-300 text-green-700 hover:bg-green-200" : status === "wrong" ? "bg-red-100 border-red-300 text-red-700 hover:bg-red-200" : "bg-orange-100 border-orange-300 text-orange-700 hover:bg-orange-200"}`}>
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
                            <Link href="/assignments">
                                <DropdownMenuItem>Save and Exit</DropdownMenuItem>
                            </Link>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </div>
    )
}
