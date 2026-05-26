"use client";

import { useEffect, useState, useContext, JSX } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

import { CheckCircle, AlertTriangle, AlertCircle, XCircle, ChevronRight, TrendingUp, ExternalLink } from "lucide-react";

import { Announcement, Assignment } from "@/app/api/types";
import { cn } from "@/lib/utils";
import { queryAPI } from "@/lib/utils";
import { NavbarContext } from "@/lib/NavbarProvider";
import Link from "next/link";

export default function HomePage(): JSX.Element {
    const { setShowNavbar } = useContext(NavbarContext);
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [showAllAnnouncements, setShowAllAnnouncements] = useState<boolean>(false);
    const [upcomingAssignments, setUpcomingAssignments] = useState<(Assignment & {assignedByName: string, name: string, dueDate: string})[]>([]);
    const [newSummary, setNewSummary] = useState<Record<string, number[][]>>({});

    setShowNavbar(true);

    const displayedAnnouncements = showAllAnnouncements ? announcements.filter((val) => val.status === "active") : announcements.filter((val) => val.status === "active").slice(0, 3);

    const getAlertVariant = (type: string): "default" | "destructive" => {
        switch (type) {
            case "destructive":
                return "destructive";
            default:
                return "default";
        }
    };

    const getAlertIcon = (type: string): JSX.Element => {
        switch (type) {
            case "success":
                return <CheckCircle className="h-4 w-4 mb-[1px]" />;
            case "warning":
                return <AlertTriangle className="h-4 w-4 mb-[1px]" />;
            case "destructive":
                return <XCircle className="h-4 w-4 mb-[1px]" />;
            default:
                return <AlertCircle className="h-4 w-4 mb-[1px]" />;
        }
    };

    const getAlertClasses = (type: string): string => {
        switch (type) {
            case "success":
                return "border-green-500/50 text-green-700 dark:border-green-500 dark:text-green-400 [&>svg]:text-green-500 bg-green-500/10 backdrop-blur-md border border-green-500/20 shadow-sm";
            case "warning":
                return "border-yellow-500/50 text-yellow-700 dark:border-yellow-500 dark:text-yellow-400 [&>svg]:text-yellow-500 bg-yellow-500/10 backdrop-blur-md border border-yellow-500/20 shadow-sm";
            case "info":
                return "border-blue-500/50 text-blue-700 dark:border-blue-500 dark:text-blue-400 [&>svg]:text-blue-500 bg-blue-500/10 backdrop-blur-md border border-blue-500/20 shadow-sm";
            case "destructive":
                return "bg-red-500/10 backdrop-blur-md border border-red-500/20 shadow-sm";
            default:
                return "bg-white/70 dark:bg-gray-950/70 backdrop-blur-md border border-white/20 dark:border-gray-800/30 shadow-sm";
        }
    };

    const getStatusBadge = (status: string): JSX.Element => {
        switch (status) {
            case "completed":
                return (
                    <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">Completed</Badge>
                );
            case "overdue":
                return <Badge variant="destructive">Overdue</Badge>;
            case "incomplete":
                return <Badge variant="outline">Incomplete</Badge>;
            default:
                return <></>;
        }
    };

    useEffect(() => {
        async function main() {
            setAnnouncements((await queryAPI("announcements", "get")).announcements as Announcement[]);
        }
        async function main2() {
            setUpcomingAssignments((await queryAPI("assignments", "all")).assignments as (Assignment & {assignedByName: string, name: string, dueDate: string})[]);
        }
        async function main3() {
            const grade = (await queryAPI("user", "attendance")).grade as number;
            if (grade >= 0) setNewSummary((newSummary) => ({ ...newSummary, Attendance: [[grade*100, 100]] }));
        }
        main();
        main2();
        main3();
    }, []);

    useEffect(() => {
        setNewSummary(upcomingAssignments
            .filter(a => a.submitted)
            .reduce((acc, a) => {
                const pct = [+a.pointsEarned, +a.pointsPossible];
                (acc[a.type[0].toUpperCase() + a.type.slice(1)] ??= []).push(pct);
                return acc;
            }, {} as Record<string, number[][]>));
    }, [upcomingAssignments]);

    const weights = {
        Test: 0.4,
        Roleplay: 0.4,
        Attendance: 0.2
    };
    
    const gradesSummary = {
        overallGrade: Object.entries(newSummary).reduce((total, [type, assignments]) => {
            const totalEarned = assignments.reduce((sum, [earned]) => sum + earned, 0);
            const totalPossible = assignments.reduce((sum, [, possible]) => sum + possible, 0);
            const categoryGrade = totalPossible > 0 ? (totalEarned / totalPossible) * 100 : 0;
            return total + (categoryGrade * (weights[type as keyof typeof weights] || 0));
        }, 0) / Object.entries(weights).filter(([key]) => key in newSummary).reduce((sum, [, weight]) => sum + weight, 0),
        categories: Object.entries(newSummary).map(([type, assignments]) => {
            const totalEarned = assignments.reduce((sum, [earned]) => sum + earned, 0);
            const totalPossible = assignments.reduce((sum, [, possible]) => sum + possible, 0);
            const overallGrade = totalPossible > 0 ? (totalEarned / totalPossible) * 100 : 0;
            let trend = "stable";
            if (assignments.length === 1) {
                trend = "up";
            } else if (assignments.length >= 2) {
                const midPoint = Math.floor(assignments.length / 2);
                const firstHalf = assignments.slice(0, midPoint);
                const secondHalf = assignments.slice(midPoint);
                const firstHalfEarned = firstHalf.reduce((sum, [earned]) => sum + earned, 0);
                const firstHalfPossible = firstHalf.reduce((sum, [, possible]) => sum + possible, 0);
                const firstHalfPct = firstHalfPossible > 0 ? firstHalfEarned / firstHalfPossible : 0;
                const secondHalfEarned = secondHalf.reduce((sum, [earned]) => sum + earned, 0);
                const secondHalfPossible = secondHalf.reduce((sum, [, possible]) => sum + possible, 0);
                const secondHalfPct = secondHalfPossible > 0 ? secondHalfEarned / secondHalfPossible : 0;
                const difference = Math.abs(secondHalfPct - firstHalfPct);
                if (difference > 0.02) {
                    trend = secondHalfPct > firstHalfPct ? "up" : "down";
                }
            }
            return {
                name: type,
                grade: overallGrade,
                trend
            };
        })
    };

    return (
        <div className="min-h-screen bg-background">
            <main className="container mx-auto px-4 py-8">
                {/* <Alert key={67420} variant={getAlertVariant("info")} className={cn(getAlertClasses("info"), "text-lg items-center mb-5 hover:underline hover:cursor-pointer")} onClick={() => window.open("/decision", "_blank", "noopener,noreferrer")}>
                    {getAlertIcon("info")}
                    <AlertTitle className="flex items-center justify-between">
                        <span className="text-[19px] pt-1">DECA State Team 2026 Decisions</span>
                        <a className="text-sm text-muted-foreground font-normal">
                            <div className="flex">
                                {"Click to access decision "}
                                <ExternalLink className="ml-1.5 mt-0.5 w-4 h-4" />
                            </div>
                        </a>
                    </AlertTitle>
                </Alert> */}
                <div className="grid gap-8 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">Announcements</h2>
                            <Button variant="ghost" size="sm" onClick={() => setShowAllAnnouncements(!showAllAnnouncements)}>
                                {showAllAnnouncements ? "Show Less" : "View All"}
                            </Button>
                        </div>
                        <div className="space-y-4">
                            {displayedAnnouncements.map((announcement) => (
                                <Alert key={announcement.id} variant={getAlertVariant(announcement.type)} className={cn(getAlertClasses(announcement.type), "text-lg items-center")}>
                                    {getAlertIcon(announcement.type)}
                                    <AlertTitle className="flex items-center justify-between">
                                        <span className="text-[19px] pt-1">{announcement.title}</span>
                                        <span className="text-xs text-muted-foreground font-normal">
                                            {(new Date(announcement.updatedAt)).toLocaleDateString("en-US", { month: "long", day: "numeric" }) + ((new Date(announcement.updatedAt)).getFullYear() === new Date().getFullYear() ? "" : ", " + (new Date(announcement.updatedAt)).getFullYear())}
                                        </span>
                                    </AlertTitle>
                                    <AlertDescription>
                                        <RichTextEditor value={announcement.message} onChange={() => {}} disabled={true} childAttributes="[&_*]:!m-0 [&_*]:!mb-[3px]" childStyles="zoom: 0.9" />
                                    </AlertDescription>
                                </Alert>
                            ))}
                        </div>
                        <div className="mt-12">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">Upcoming Assignments</h2>
                                <Link href="/assignments">
                                    <Button variant="ghost" size="sm">View All <ChevronRight className="h-4 w-4" /></Button>
                                </Link>
                            </div>
                            <Card className="py-0">
                                <CardContent className="p-0">
                                    <div className="divide-y divide-border">
                                        {upcomingAssignments.slice(0, 5).map((assignment) => (
                                            <div key={assignment.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors hover:underline cursor-pointer"onMouseDown={(e) => {if (e.button === 0) {e.preventDefault(); window.open(`/assignment/${assignment.type}/${assignment.id}/${assignment.submitted ? "review" : "attempt"}`, "_blank", "noopener,noreferrer")}}}>
                                                <div className="flex-1">
                                                    <h3 className="font-medium text-foreground">{assignment.name}</h3>
                                                    <p className="text-sm text-muted-foreground">Assigned By {assignment.assignedByName}</p>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="text-right">
                                                        <div className="flex items-center gap-1 text-sm text-muted-foreground">{assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : "No Due Date"}</div>
                                                        <div className="text-sm font-medium">{assignment.pointsPossible} pts</div>
                                                    </div>
                                                    {getStatusBadge(assignment.submitted ? "completed" : (assignment.dueDate && new Date(assignment.dueDate) < new Date() ? "overdue" : "incomplete"))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">Grades Overview</h2>
                            <div className="text-sm text-muted-foreground">Warnings Left: 5/5</div>
                        </div>
                        <Card className="mb-6">
                            <CardHeader className="text-center">
                                <CardTitle className="text-3xl font-bold text-primary">{!isNaN(gradesSummary.overallGrade) ? `${gradesSummary.overallGrade.toFixed(2)}%` : "N/A" }</CardTitle>
                                <CardDescription>Overall Grade</CardDescription>
                            </CardHeader>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Category Breakdown</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {Object.keys(weights).map((name, index) => {
                                    let category = gradesSummary.categories.find(c => c.name === name);
                                    if (!category) {
                                        category = {
                                            name,
                                            grade: -1,
                                            trend: "stable"
                                        };
                                    }
                                    return (
                                        <div key={index} className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-sm font-medium text-foreground">{category.name}</span>
                                                    <span className="text-sm font-bold text-foreground">{category.grade >= 0 ? category.grade.toFixed(2) : "N/A"}{category.grade >= 0 ? "%" : ""}</span>
                                                </div>
                                            </div>
                                            <div className={`${category.grade >= 0 ? "ml-3" : ""} ${category.name === "Attendance" ? "hidden" : ""}`}>
                                                {category.grade >= 0 && category.trend === "up" && <TrendingUp className="h-4 w-4 text-green-500" />}
                                                {category.grade >= 0 && category.trend === "down" && <TrendingUp className="h-4 w-4 text-red-500 rotate-180" />}
                                                {category.grade >= 0 && category.trend === "stable" && <div className="h-4 w-4 rounded-full bg-gray-400" />}
                                            </div>
                                        </div>
                                    );
                                })}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
}
