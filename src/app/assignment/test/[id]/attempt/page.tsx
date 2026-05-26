"use client";

import { useState, use, useEffect, useContext, JSX, useRef } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { FingerprintVisualizer } from "@/components/ui/fingerprint";

import { ArrowRight, BookOpen, Calculator, CheckCircle, CheckCircle2, ChevronLeft, ChevronRight, Clock, Eye, FileText, Flag, GripVertical, Home, LoaderCircle, Lock, Menu, Target, Timer, User, X } from "lucide-react";

import { CheatingContext } from "@/lib/CheatingProvider";
import { NavbarContext } from "@/lib/NavbarProvider";
import { queryAPI } from "@/lib/utils";
import Link from "next/link";
import FingerprintJS from "@fingerprintjs/fingerprintjs";
import { BaseAssignment, Question, TestAssignment } from "@/app/api/types";
import { usePathname, useRouter } from "next/navigation";
import Draggable from "react-draggable";
import Script from "next/script";
import { useEventListener } from "usehooks-ts";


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

async function enableLock(): Promise<void> {
    // @ts-expect-error cross platform support
    const supportsKeyboardLock = ("keyboard" in navigator) && ("lock" in navigator.keyboard);
    if (supportsKeyboardLock) {
        // @ts-expect-error cross platform support
        await navigator.keyboard.lock(["Escape", "Tab", "AltLeft", "AltRight", "ControlLeft", "ControlRight", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "F13", "F14", "F15", "F16", "F17", "F18", "F19", "F20", "F21", "F22", "F23", "F24", "Fn", "FnLock"]);
    }
    const element = document.documentElement;
    // @ts-expect-error cross platform support
    const requestFullscreen = element.requestFullscreen || element.mozRequestFullScreen || element.webkitRequestFullscreen || element.msRequestFullscreen;
    if (requestFullscreen) await requestFullscreen.call(element);
    if (!document.getElementById("ui-lock-styles")) {
        const style = document.createElement("style");
        style.id = "ui-lock-styles";
        style.textContent = `* { -webkit-user-select: none !important; -moz-user-select: none !important; -ms-user-select: none !important; user-select: none !important; -webkit-touch-callout: none !important; -webkit-tap-highlight-color: transparent !important; } body { -webkit-user-select: none !important; -moz-user-select: none !important; -ms-user-select: none !important; user-select: none !important; } img { -webkit-user-drag: none !important; -khtml-user-drag: none !important; -moz-user-drag: none !important; -o-user-drag: none !important; user-drag: none !important; pointer-events: none !important; } ::-webkit-scrollbar { display: none !important; } * { -ms-overflow-style: none !important; scrollbar-width: none !important; }`;
        document.head.appendChild(style);
    }
    window.isLocked = true;
}

async function disableLock(): Promise<void> {
    // @ts-expect-error cross platform support
    const supportsKeyboardLock = ("keyboard" in navigator) && ("lock" in navigator.keyboard);
    if (supportsKeyboardLock) {
        // @ts-expect-error cross platform support
        navigator.keyboard.unlock();
    }
    const style = document.getElementById("ui-lock-styles");
    if (style) {
        style.remove();
    }
    window.isLocked = false;
    // @ts-expect-error cross platform support
    const exitFullscreen = document.exitFullscreen || document.mozCancelFullScreen || document.webkitExitFullscreen || document.msExitFullscreen;
    if (exitFullscreen && document.fullscreenElement) {
        await exitFullscreen.call(document);
    }
}

export default function AssignmentPage({ params }: { params: Promise<{ id: string }> }): JSX.Element {
    const { id } = use(params);
    const [testData, setTestData] = useState<(BaseAssignment & TestAssignment & { assignedByName: string; dueDate: string; isLocked: boolean; questions: Question[]; closeAfter: number }) | null>(null);
    const [isStarting, setIsStarting] = useState<boolean>(false);
    const [currentState, setCurrentState] = useState<"start" | "testing" | "finished">("start");
    const { setShowNavbar } = useContext(NavbarContext);
    const { isCheating, setIsCheating } = useContext(CheatingContext);
    const [fix, setFix] = useState<boolean>(false);
    const [logs, setLogs] = useState<[Date, string][]>([]); // eslint-disable-line @typescript-eslint/no-unused-vars
    const [currentQuestion, setCurrentQuestion] = useState<number>(0);
    const [answers, setAnswers] = useState<number[]>([]);
    const [flagged, setFlagged] = useState<boolean[]>([]);
    const [struckThrough, setStruckThrough] = useState<number[][]>([]);
    const [timeLeft, setTimeLeft] = useState<number>(testData ? testData.timeLeft : -1);
    const [showReview, setShowReview] = useState<boolean>(false);
    const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
    const [submitOpen, setSubmitOpen] = useState<boolean>(false);
    const [exitOpen, setExitOpen] = useState<boolean>(false);
    const [hash, setHash] = useState<string>("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");
    const [testResults, setTestResults] = useState<BaseAssignment & TestAssignment | null>(null);
    const [startDisabled, setStartDisabled] = useState<boolean>(false);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        window.isTesting = false;
    }, [id]);

    useEffect(() => {
        async function main() {
            const slug = (await queryAPI("assignment", "destination", { id })).slug;
            if (pathname !== slug) router.replace(slug);
            else {
                const testData = (await queryAPI("assignment", "get", { id })).assignment as (BaseAssignment & TestAssignment & { assignedByName: string; dueDate: string; isLocked: boolean; questions: Question[]; closeAfter: number });
                setAnswers(testData.answers);
                setFlagged(testData.flagged);
                setStruckThrough(testData.questions.map(() => []));
                setTimeLeft(testData.timeLeft);
                if (testData.dueDate) {
                    const dueDate = new Date(testData.dueDate);
                    if (testData.closeAfter >= 0) dueDate.setDate(dueDate.getDate() + testData.closeAfter);
                    // if (new Date() > dueDate || testData.submitted) setStartDisabled(true);
                }
                setTestData(testData);
            }
        }
        main();
    }, [id, pathname, router]);

    const handleStartTest = (): void => {
        setIsStarting(true);
        setTimeout(async () => {
            setIsStarting(false);
            setLogs((prev) => [...prev, [new Date(), "Student started the test"]]);
            setCurrentState("testing");
            setShowNavbar(false);
            window.scrollTo(0, 0);
            window.isTesting = true;
            if (testData!.isLocked) {
                await enableLock();
            }
        }, 1000);
    };

    useEffect(() => {
        async function main(): Promise<void> {
            if (isCheating) {
                setFix(true);
            } else if (!isCheating && fix) {
                await enableLock();
                requestAnimationFrame(() => {
                    setTimeout(() => {
                        if (window.isLocked && !document.fullscreenElement) {
                            setLogs((prev) => [...prev, [new Date(), "[cheat] Question " + (currentQuestion+1) + ": Student exited fullscreen"]]);
                            setIsCheating(true);
                        }
                    }, 0);
                });
            }
        }
        main();
    }, [isCheating]); // eslint-disable-line react-hooks/exhaustive-deps

    const formatDuration = (minutes: number): string => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (hours > 0) {
            return `${hours}h ${mins}m`;
        }
        return `${mins} minutes`;
    };

    useEffect(() => {
        window.isLocked = false;
        const contextmenuHandler = (e: Event): boolean => {
            if (window.isLocked) {
                e.preventDefault();
                return false;
            }
            return true;
        };
        document.addEventListener("contextmenu", contextmenuHandler);
        const keydownHandler = (e: KeyboardEvent): boolean => {
            if (window.isLocked) {
                const ctrlKey = e.ctrlKey || e.metaKey;
                if (ctrlKey || ["F12", "Escape", "Tab", "Alt", "Control", "Meta"].includes(e.key) || (e.key.startsWith("F") && e.key.length <= 3)) {
                    e.preventDefault();
                    return false;
                }
            }
            return true;
        };
        document.addEventListener("keydown", keydownHandler, true);
        const blockClipboard = (e: Event): boolean => {
            if (window.isLocked) {
                e.preventDefault();
                return false;
            }
            return true;
        };
        ["copy", "cut", "paste"].forEach(event => {
            document.addEventListener(event, blockClipboard);
        });
        const selectstartHandler = (e: Event): boolean => {
            if (window.isLocked) {
                e.preventDefault();
                return false;
            }
            return true;
        };
        document.addEventListener("selectstart", selectstartHandler);
        const dragstartHandler = (e: Event): boolean => {
            if (window.isLocked) {
                e.preventDefault();
                return false;
            }
            return true;
        };
        document.addEventListener("dragstart", dragstartHandler);
        const blurHandler = (): void => {
            if (window.isLocked) {
                setLogs((prev) => [...prev, [new Date(), "[cheat] Question " + (currentQuestion+1) + ": Student left the page"]]);
                setIsCheating(true);
            }
        };
        window.addEventListener("blur", blurHandler);
        const visibilityChangeHandler = (): void => {
            if (document.hidden && window.isLocked) {
                setLogs((prev) => [...prev, [new Date(), "[cheat] Question " + (currentQuestion+1) + ": Student left the page"]]);
                setIsCheating(true);
            }
        };
        document.addEventListener("visibilitychange", visibilityChangeHandler);
        const printScreenHandler = (e: KeyboardEvent): void => {
            if (e.key === "PrintScreen" && window.isLocked) {
                e.preventDefault();
                setLogs((prev) => [...prev, [new Date(), "[cheat] Question " + (currentQuestion+1) + ": Student attempted to screenshot"]]);
                setIsCheating(true);
            }
        };
        document.addEventListener("keyup", printScreenHandler);
        const beforeunloadHandler = (e: BeforeUnloadEvent): string | undefined => {
            if (window.isLocked || window.isTesting) {
                const message = "The test is still in session. Are you sure you want to leave?";
                e.returnValue = message;
                return message;
            }
        };
        window.addEventListener("beforeunload", beforeunloadHandler);
        const fullscreenChangeHandler = async (): Promise<void> => {
            requestAnimationFrame(() => {
                setTimeout(() => {
                    if (window.isLocked && !document.fullscreenElement) {
                        setLogs((prev) => [...prev, [new Date(), "[cheat] Question " + (currentQuestion+1) + ": Student exited fullscreen"]]);
                        setIsCheating(true);
                    }
                }, 0);
            });
        };
        ["fullscreenchange", "webkitfullscreenchange", "mozfullscreenchange", "msfullscreenchange"].forEach(
            eventType => document.documentElement.addEventListener(eventType, fullscreenChangeHandler, true)
        );
    }, []); // eslint-disable-line react-hooks/exhaustive-deps


    useEffect(() => {
        if (currentState !== "testing") return;
        queryAPI("assignment", "save", { id, timeLeft, answers, flagged });
        if (timeLeft === 0) {
            handleSubmitTest();
        } else {
            if (!isSubmitted) {
                const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
                return () => clearTimeout(timer);
            }
        }
    }, [timeLeft, currentState]); // eslint-disable-line react-hooks/exhaustive-deps

    // const saveState = async () => {
    //     console.log(currentState);
    //     if (currentState === "testing") {
    //         const newTestData = (await queryAPI("assignment", "save", { id, timeLeft, answers, flagged })).assignment as Assignment & TestAssignment;
    //         setAnswers(prev => prev.map((v, i) => newTestData.answers[i] ?? v));
    //         setFlagged(prev => prev.map((v, i) => newTestData.flagged[i] ?? v));
    //         setTimeLeft(newTestData.timeLeft);
    //     }
    //     useTimeout(() => saveState(), 1000);
    // };
    // useEffect(() => void saveState(), []);

    const formatTime = (seconds: number): string => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    };

    const handleAnswerSelect = (questionIndex: number, optionIndex: number): void => {
        setAnswers(answers => [...answers.slice(0, questionIndex), optionIndex, ...answers.slice(questionIndex + 1)]);
    };

    const handleFlagQuestion = (questionIndex: number): void => {
        setFlagged(flagged => [...flagged.slice(0, questionIndex), !flagged[questionIndex], ...flagged.slice(questionIndex + 1)]);
    };

    const handleStrikeThrough = (questionId: number, optionIndex: number): void => {
        setStruckThrough(struckThrough => ({...struckThrough, [questionId]: struckThrough[questionId].includes(optionIndex) ? struckThrough[questionId].filter(e => e !== optionIndex) : [...struckThrough[questionId], optionIndex]}));
    };

    const handleSubmitTest = async (): Promise<void> => {
        setIsSubmitted(true);
        const finalData = (await queryAPI("assignment", "submit", { id, timeLeft, answers, flagged })).assignment;
        setTestResults(finalData);
        window.scrollTo(0, 0);
        window.isTesting = false;
        await disableLock();
        setSubmitOpen(false);
        setCurrentState("finished");
        setShowNavbar(true);
    };

    const getQuestionStatus = (questionIndex: number): string => {
        if (flagged[questionIndex]) return "flagged";
        if (answers[questionIndex] > -1) return "answered";
        return "unanswered";
    };

    const handleQuestionNavigation = (questionIndex: number): void => {
        setCurrentQuestion(questionIndex);
        if (showReview) {
            setShowReview(false);
        }
    };
    const currentQ = testData ? testData.questions[currentQuestion] : null;
    const getScoreColor = (score: number): string => {
        if (score >= 90) return "text-green-600";
        if (score >= 80) return "text-primary";
        if (score >= 70) return "text-yellow-600";
        return "text-orange-600";
    };
    useEffect(() => {
        const setFp = async (): Promise<void> => {
            const fp = await FingerprintJS.load();
            const { visitorId } = await fp.get();
            setHash(visitorId);
        };
        setFp();
    }, []);

    const nodeRef = useRef<HTMLDivElement>(null);
    const [dragging, setDragging] = useState(false);

    const [windowSize, setWindowSize] = useState({
        centerX: 0,
        centerY: 0
    });
    useEffect(() => {
        const updateWindowSize = () => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            const centerX = width / 2;
            const centerY = height / 2;
            setWindowSize({
                centerX,
                centerY
            });
        };
        updateWindowSize();
        window.addEventListener("resize", updateWindowSize);
        return () => {
            window.removeEventListener("resize", updateWindowSize);
        };
    }, []);

    const [showCalculator, setShowCalculator] = useState(false);

    const handleKeyPress = (e: KeyboardEvent) => {
        const key = e.key.toLowerCase();
        console.log(key);
        if (key >= "a" && key <= "z" && key.length === 1) {
            const index = key.charCodeAt(0) - "a".charCodeAt(0);
            if (currentState === "testing" && !showReview && index < currentQ!.options.length) handleAnswerSelect(currentQuestion, index);
        } else if ((key === "enter" || key === "arrowright" || key === " ") && currentState === "testing" && currentQuestion !== testData!.questions.length - 1) {
            setCurrentQuestion(Math.min(testData!.questions.length - 1, currentQuestion + 1));
        } else if (key === "arrowleft" && currentState === "testing" && currentQuestion !== 0) {
            setCurrentQuestion(Math.max(0, currentQuestion - 1));
        }
    };
    useEventListener("keydown", handleKeyPress);
    

    if (!testData) return <></>;

    return (
        <>
            {currentState === "start" && (
                <div className="min-h-screen bg-background">
                    <main className="container mx-auto px-4 py-8 max-w-4xl">
                        <div className="space-y-8">
                            <Card className="border-2">
                                <CardHeader className="text-center pb-4">
                                    <CardTitle className="text-2xl font-bold text-primary flex items-center justify-center gap-2">{testData.name}</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                                                <Clock className="h-5 w-5 text-primary" />
                                                <div>
                                                    <p className="font-medium text-foreground">Duration</p>
                                                    <p className="text-lg font-bold text-primary">{testData.timeLimit >= 0 ? formatDuration(testData.timeLimit/60) : "Untimed"}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                                                <FileText className="h-5 w-5 text-primary" />
                                                <div>
                                                    <p className="font-medium text-foreground">Questions</p>
                                                    <p className="text-lg font-bold text-primary">{testData.questions.length} questions</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                                                <User className="h-5 w-5 text-primary" />
                                                <div>
                                                    <p className="font-medium text-foreground">Assigned by</p>
                                                    <p className="text-lg font-bold text-primary">{testData.assignedByName}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                                                <Lock className="h-5 w-5 text-primary" />
                                                <div>
                                                    <p className="font-medium text-foreground">Browser Lock</p>
                                                    <p className="text-lg font-bold text-primary">{testData.isLocked ? "Enabled" : "Disabled"}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                            <div className="space-y-4">
                                {
                                    testData.isLocked && <>
                                        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                                            Browser Lockdown Enabled
                                        </h2>
                                        <Alert className="border-destructive/50 bg-destructive/10">
                                            <Timer className="h-4 w-4" />
                                            <AlertTitle className="text-destructive font-semibold">This test enables browser lockdown. Once started:</AlertTitle>
                                            <AlertDescription className="text-destructive">
                                                <ul className="list-disc list-inside mt-2 space-y-1">
                                                    <li>Exam will be displayed in full-screen mode</li>
                                                    <li>Right-click and keyboard shortcuts are disabled</li>
                                                    <li>Switching to other applications will be logged</li>
                                                    <li>If suspicious activity is detected, score may be invalidated</li>
                                                </ul>
                                            </AlertDescription>
                                        </Alert>
                                    </>
                                }
                            </div>
                            <Card className="border-2 border-primary/20 bg-primary/5">
                                <CardContent className="pt-6">
                                    <div className="text-center space-y-4 mb-6">
                                        <div className="space-y-2">
                                            <h3 className="text-xl font-bold text-foreground">Ready to Begin?</h3>
                                            <p className="text-muted-foreground">
                                                {!startDisabled ? "Once you click \"Start Test\", the timer will begin and you cannot pause or restart." : "This assignment has been closed for submissions."}
                                            </p>
                                        </div>
                                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                                            <Button
                                                onClick={handleStartTest}
                                                disabled={isStarting || startDisabled}
                                                size="lg"
                                                className="px-8 py-3 text-lg font-semibold min-w-[200px]"
                                            >
                                                {isStarting ? (
                                                    <>
                                                        <LoaderCircle className="h-5 w-5 mr-2 animate-spin" />
                                                        Starting Test...
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle2 className="h-5 w-5 mr-2" />
                                                        Start Test
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </main>
                </div>
            )}
            {currentState === "testing" && (
                <div className="min-h-screen bg-gray-50 pb-20">
                    <Script src="https://www.desmos.com/api/v1.11/calculator.js?apiKey=b543cb1a3cfd43e080d3514f73b073e4" onReady={() => {
                        const elt = document.getElementById("calculator");
                        // @ts-expect-error implementing desmos calculator
                        Desmos.FourFunctionCalculator(elt, { settingsMenu: false });
                    }} />
                    <Draggable nodeRef={nodeRef} handle=".handle" onStart={() => setDragging(true)} onStop={() => setDragging(false)} bounds="parent" defaultClassName={`z-99 absolute !w-[400px] !h-[600px] ${!showCalculator ? "hidden": ""}`} defaultPosition={{ x: windowSize.centerX - 200, y: windowSize.centerY - 300 }}>
                        <Card ref={nodeRef} className="!p-6 !px-0">
                            <CardHeader className="mt-[5px]">
                                <CardTitle>Four-Function Calculator</CardTitle>
                                <CardDescription>Provided by Desmos</CardDescription>
                                <CardAction>
                                    <Button variant="ghost" className={`handle ${!dragging ? "cursor-grab" : "cursor-grabbing"} w-8 h-8 mr-[-5px]`}>
                                        <GripVertical />
                                    </Button>
                                </CardAction>
                            </CardHeader>
                            <CardContent>
                                <div id="calculator" className="h-120 mt-[-10px] mb-[10px]" />
                            </CardContent>
                        </Card>
                    </Draggable>
                    <div className="bg-white border-b px-6 py-4">
                        <div className="max-w-6xl mx-auto flex items-center justify-between">
                            <div>
                                <h1 className="text-xl font-semibold">{testData.name}</h1>
                                <p className="text-sm text-gray-600">
                                    Question {currentQuestion + 1} of {testData.questions.length}
                                </p>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2 text-sm">
                                    {
                                        timeLeft > 0 && <>
                                            <Clock className="w-4 h-4" />
                                            <span className={`font-medium ${timeLeft < 300 ? "text-red-600" : "text-gray-700"}`}>
                                                {formatTime(timeLeft)}
                                            </span>
                                        </>
                                    }
                                </div>
                                <Button onClick={() => setShowCalculator((prev) => !prev)} variant="outline" size="sm">
                                    <Calculator className="w-4 h-4 mr-1" />
                                    {!showCalculator ? "Open" : "Close"} Calculator
                                </Button>
                                <Button onClick={() => setShowReview(true)} variant="outline" size="sm">
                                    <Eye className="w-4 h-4 mr-2" />
                                    Review
                                </Button>
                                <Button onClick={() => setSubmitOpen(true)} size="sm">
                                    Submit Test
                                </Button>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white border-b">
                        <div className="max-w-6xl mx-auto">
                            <FingerprintVisualizer hash={hash} className="h-1 rounded-none" />
                        </div>
                    </div>
                    {
                        (!showReview) ? (
                            <div className="max-w-6xl mx-auto p-6">
                                <div className="grid md:grid-cols-1 gap-6">
                                    <div className="md:col-span-1">
                                        <Card>
                                            <CardContent>
                                                <div className="flex items-center justify-between mb-6">
                                                    <h2 className="text-lg font-semibold">Question {currentQuestion+1}</h2>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleFlagQuestion(currentQuestion)}
                                                        className={flagged[currentQuestion] ? "text-yellow-600 border-yellow-600" : ""}
                                                    >
                                                        <Flag className={`w-4 h-4 mr-2 ${flagged[currentQuestion] ? "fill-current" : ""}`} />
                                                        {flagged[currentQuestion] ? "Flagged" : "Flag"}
                                                    </Button>
                                                </div>
                                                <div className="mb-6">
                                                    <p className="text-base font-medium leading-relaxed">
                                                        {
                                                            ReactHtmlParser(currentQ!.question.split(". ").slice(1).join(". "), { transform })
                                                        }
                                                    </p>
                                                </div>
                                                <div className="space-y-3 mb-8">
                                                    {currentQ!.options.map((option, index) => {
                                                        const isSelected = answers[currentQuestion] === index;
                                                        const isStruckThrough = struckThrough[currentQuestion].includes(index);
                                                        return (
                                                            <div
                                                                key={index}
                                                                className={`relative group w-full p-4 text-left rounded-lg border-2 transition-all hover:bg-gray-50 cursor-pointer ${isSelected ? "border-blue-500 bg-blue-50 text-blue-900" : "border-gray-200 hover:border-gray-300"} ${isStruckThrough ? "opacity-60" : ""}`}
                                                                onClick={() => {
                                                                    if (isStruckThrough) handleStrikeThrough(currentQuestion, index);
                                                                    handleAnswerSelect(currentQuestion, index);
                                                                }}
                                                            >
                                                                <div className="flex items-start justify-between gap-3">
                                                                    <div className="flex items-start gap-3 flex-1">
                                                                        <div
                                                                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-medium mt-0.5 ${isSelected ? "border-blue-500 bg-blue-500 text-white" : "border-gray-300"} ${isStruckThrough ? "line-through" : ""}`}
                                                                        >
                                                                            {String.fromCharCode(65 + index)}
                                                                        </div>
                                                                        <span className={`leading-relaxed ${isStruckThrough ? "line-through" : ""}`}>{option.split(". ").slice(1).join(". ")}</span>
                                                                    </div>
                                                                    <button
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            if (isSelected && !isStruckThrough) handleAnswerSelect(currentQuestion, -1);
                                                                            handleStrikeThrough(currentQuestion, index);
                                                                        }}
                                                                        className={`w-6 h-6 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-all ${isStruckThrough ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                                                                        title={isStruckThrough ? "Remove strikethrough" : "Strike through"}
                                                                    >
                                                                        <X className="w-4 h-4" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                                <div className="flex items-center justify-between pt-6 border-t">
                                                    <Button
                                                        variant="outline"
                                                        onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                                                        disabled={currentQuestion === 0}
                                                    >
                                                        <ChevronLeft className="w-4 h-4 mr-2" />
                                                        Previous
                                                    </Button>
                                                    <span className="text-sm text-gray-600">
                                                        {currentQuestion + 1} of {testData.questions.length}
                                                    </span>
                                                    <Button
                                                        variant="outline"
                                                        onClick={() => setCurrentQuestion(Math.min(testData.questions.length - 1, currentQuestion + 1))}
                                                        disabled={currentQuestion === testData.questions.length - 1}
                                                    >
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
                                        <h3 className="text-lg font-semibold mb-4">Question Overview</h3>
                                        <div className="grid grid-cols-10 gap-2 mb-4">
                                            {testData.questions.map((q, index) => {
                                                const status = getQuestionStatus(index)
                                                return (
                                                    <button
                                                        key={index}
                                                        onClick={() => handleQuestionNavigation(index)}
                                                        className={`w-10 h-10 rounded-lg text-sm font-medium border-2 transition-colors ${status === "answered" ? "bg-blue-100 border-blue-300 text-blue-700 hover:bg-blue-200" : status === "flagged" ? "bg-yellow-100 border-yellow-300 text-yellow-700 hover:bg-yellow-200" : "bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200"}`}
                                                        disabled={isSubmitted}
                                                    >
                                                        {index+1}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                        <div className="flex items-center gap-6 text-sm">
                                            <div className="flex items-center gap-2">
                                                <div className="w-4 h-4 bg-blue-100 border border-blue-300 rounded"></div>
                                                <span>Answered</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded"></div>
                                                <span>Flagged</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="w-4 h-4 bg-gray-100 border border-gray-300 rounded"></div>
                                                <span>Unanswered</span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )
                    }
                    <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg py-3 px-4">
                        <div className="max-w-6xl mx-auto flex items-center gap-3">
                            <div className="flex-1 overflow-x-auto">
                                <div className="flex items-center gap-2 px-2 py-1">
                                    {testData.questions.map((q, index) => {
                                        const status = getQuestionStatus(index)
                                        return (
                                            <button
                                                key={index}
                                                onClick={() => { setCurrentQuestion(index); setShowReview(false) }}
                                                className={`min-w-[36px] h-9 rounded-full text-xs font-medium border-2 transition-colors flex items-center justify-center ${currentQuestion === index ? "bg-blue-500 border-blue-500 text-white" : status === "answered" ? "bg-blue-100 border-blue-300 text-blue-700 hover:bg-blue-200" : status === "flagged" ? "bg-yellow-100 border-yellow-300 text-yellow-700 hover:bg-yellow-200" : "bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200"}`}
                                            >
                                                {index+1}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="shrink-0 bg-gray-700 text-white hover:bg-gray-800 border-gray-700 hover:text-white"
                                    >
                                        <Menu className="w-4 h-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-56" align="end">
                                    <DropdownMenuLabel>Test Options</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => setShowReview(true)}>Review</DropdownMenuItem>
                                    <DropdownMenuItem onClick={async () => {
                                        // setExitOpen(true)
                                        window.scrollTo(0, 0);
                                        window.isTesting = false;
                                        await disableLock();
                                        setExitOpen(false);
                                        setCurrentState("start");
                                        setShowNavbar(true);
                                    }}>Save and Exit</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </div>
            )}
            {currentState === "finished" && (
                <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-accent/10 relative overflow-hidden">
                    <div className="relative container mx-auto px-4 py-8 max-w-4xl">
                        <div className="text-center mb-8">
                            <h1 className="text-4xl font-black text-foreground mb-2 font-sans">Congratulations!</h1>
                            <p className="text-xl text-muted-foreground font-medium">You&apos;ve successfully completed your test</p>
                        </div>
                        <Card className="mb-8 border-2 border-primary/20 shadow-lg bg-card/80 backdrop-blur-sm bg-gradient-to-r to-primary/10 from-accent/10">
                            <CardHeader className="text-center">
                                <CardTitle className="text-2xl font-bold text-foreground mb-2">{testResults!.name}</CardTitle>
                                <div className="text-sm text-muted-foreground space-y-1">
                                    <p>Submitted: {new Date(testResults!.submittedAt).toLocaleDateString("en-US", { month: "long", day: "numeric" }) + " at " + new Date(testResults!.submittedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })}</p>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="text-center mb-10">
                                    <div className={`text-6xl font-black mb-2 ${getScoreColor(100*testResults!.pointsEarned/testResults!.pointsPossible)}`}>{Math.trunc((100*testResults!.pointsEarned/testResults!.pointsPossible)*100)/100}%</div>
                                    <Progress value={100*testResults!.pointsEarned/testResults!.pointsPossible} className="h-3 mb-4 bg-muted" />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <Card className="bg-muted/50 border-border/50">
                                        <CardContent className="p-4 text-center">
                                            <Target className="h-8 w-8 text-primary mx-auto mb-2" />
                                            <div className="text-2xl font-bold text-foreground">
                                                {testResults!.pointsEarned}/{testResults!.pointsPossible}
                                            </div>
                                            <p className="text-sm text-muted-foreground">Questions Correct</p>
                                        </CardContent>
                                    </Card>
                                    <Card className="bg-muted/50 border-border/50">
                                        <CardContent className="p-4 text-center">
                                            <Clock className="h-8 w-8 text-primary mx-auto mb-2" />
                                            <div className="text-2xl font-bold text-foreground">{formatTime(testResults!.timeLimit - testResults!.timeLeft)}</div>
                                            <p className="text-sm text-muted-foreground">Time Spent</p>
                                        </CardContent>
                                    </Card>
                                    <Card className="bg-muted/50 border-border/50">
                                        <CardContent className="p-4 text-center">
                                            <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                                            <div className="text-2xl font-bold text-foreground">Complete</div>
                                            <p className="text-sm text-muted-foreground">Status</p>
                                        </CardContent>
                                    </Card>
                                </div>
                            </CardContent>
                        </Card>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link href={`/assignment/test/${id}/review`}>
                                <Button
                                    size="lg"
                                    className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                                >
                                    <BookOpen className="h-5 w-5 mr-2" />
                                    Review Answers
                                    <ArrowRight className="h-5 w-5 ml-2" />
                                </Button>
                            </Link>
                            <Link href="/home">
                                <Button
                                    variant="outline"
                                    size="lg"
                                    className="w-full sm:w-auto border-primary/30 hover:bg-primary/10 bg-transparent"
                                >
                                    <Home className="h-5 w-5 mr-2" />
                                    Return to Home
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            )}
            <AlertDialog open={submitOpen && !isCheating}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Submit Test</AlertDialogTitle>
                        <AlertDialogDescription>
                            Once you submit the test, <b>you will not be able to make any changes to your answers</b>. Any remaining time will be forfeited.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setSubmitOpen(false)}>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleSubmitTest()} disabled={isSubmitted}>Submit</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <AlertDialog open={exitOpen && !isCheating}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Save and Exit</AlertDialogTitle>
                        <AlertDialogDescription>
                            Once you exit the test, your time will continue to run. You may resume the test at any time as long as time is remaining. Your progress will be saved. <b>Your test will be auto-submitted if time runs out.</b>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setExitOpen(false)}>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={async () => {
                            window.scrollTo(0, 0);
                            window.isTesting = false;
                            await disableLock();
                            setExitOpen(false);
                            setCurrentState("start");
                            setShowNavbar(true);
                        }}>Exit</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
