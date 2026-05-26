"use client";

import { useEffect, useState, useContext, JSX } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from "lucide-react";

import { NavbarContext } from "@/lib/NavbarProvider";
import { queryAPI } from "@/lib/utils";
import { BaseCreatedAssignment, TestCreatedAssignment } from "../api/types";

export default function Gradebook(): JSX.Element {
    const { setShowNavbar } = useContext(NavbarContext);
    const [hovering, setHovering] = useState<boolean>(false);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(10);
    const [expandedAssignments, setExpandedAssignments] = useState<Set<string>>(new Set());
    const [showDeleteDialog, setShowDeleteDialog] = useState<boolean>(false);
    const [showReopenDialog, setShowReopenDialog] = useState<boolean>(false);
    const [allAssignments, setAllAssignments] = useState<(BaseCreatedAssignment & TestCreatedAssignment & { gradebook: { submitted: boolean; pointsEarned: number; submittedAt: string; answers: number[]; pointsPossible: number; id: string; name: string }[] })[]>([]);

    setShowNavbar(true);
        
    useEffect(() => {
        async function main() {
            setAllAssignments((await queryAPI("assignments", "gradebook")).assignments as (BaseCreatedAssignment & TestCreatedAssignment & { gradebook: { submitted: boolean; pointsEarned: number; submittedAt: string; answers: number[]; pointsPossible: number; id: string; name: string }[] })[]);
        }
        main();
    }, []);

    const displayAssignments = allAssignments.filter(assignment => assignment.type !== "attendance");
    const totalPages = Math.ceil(displayAssignments.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedAssignments = displayAssignments.slice(startIndex, endIndex);

    const handlePageSizeChange = (newPageSize: string): void => {
        setPageSize(parseInt(newPageSize));
        setCurrentPage(1);
    };

    // const handleReopenAssignment = (assignmentId: string, event: React.MouseEvent): void => {
    //     event.stopPropagation();
    //     setShowReopenDialog(true);
    //     console.log(`Reopening assignment ${assignmentId}`);
    // };

    // const handleDeleteAssignment = (assignmentId: string, event: React.MouseEvent): void => {
    //     event.stopPropagation();
    //     setShowDeleteDialog(true);
    //     console.log(`Deleting assignment ${assignmentId}`);
    // };

    const toggleAssignmentExpansion = (assignmentId: string, event: React.MouseEvent): void => {
        event.stopPropagation();
        setExpandedAssignments(prev => {
            const newSet = new Set(prev);
            if (newSet.has(assignmentId)) {
                newSet.delete(assignmentId);
            } else {
                newSet.add(assignmentId);
            }
            return newSet;
        });
    };

    const calculateAssignmentAverage = (assignment: BaseCreatedAssignment & TestCreatedAssignment & { gradebook: { submitted: boolean; pointsEarned: number; submittedAt: string; answers: number[]; pointsPossible: number; id: string; name: string }[] }): number | null => {
        const submittedGrades = assignment.gradebook.filter((value) => value.submitted);
        if (submittedGrades.length === 0) return null;

        const total = submittedGrades.reduce((sum, grade) => sum + (grade.pointsEarned || 0), 0);
        return total / submittedGrades.length;
    };

    const getGradeColor = (percentage: number): string => {
        if (percentage >= 90) return "text-green-600";
        if (percentage >= 80) return "text-blue-600";
        if (percentage >= 70) return "text-yellow-600";
        if (percentage >= 60) return "text-orange-600";
        if (percentage >= 0) return "text-destructive";
        return "text-black";
    };

    return (
        <>
            <div className="min-h-screen bg-background p-6">
                <div className="max-w-7xl mx-auto space-y-6">
                    <div className="flex items-center justify-between">
                        <h1 className="text-3xl font-bold text-foreground">Gradebook</h1>
                    </div>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <CardTitle>Assignments</CardTitle>
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Show:</span>
                                <Select value={pageSize.toString()} onValueChange={handlePageSizeChange}>
                                    <SelectTrigger className="w-20">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="5">5</SelectItem>
                                        <SelectItem value="10">10</SelectItem>
                                        <SelectItem value="20">20</SelectItem>
                                        <SelectItem value="50">50</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-border">
                                            <th className="text-left py-3 px-4 font-semibold">Assignment</th>
                                            <th className="text-left py-3 px-4 font-semibold">Due Date</th>
                                            <th className="text-left py-3 px-4 font-semibold">Category</th>
                                            <th className="text-right py-3 px-4 font-semibold">Average Score</th>
                                            <th className="text-right py-3 px-4 font-semibold">Turned In</th>
                                            <th className="text-right py-3 px-4 font-semibold">Submissions Allowed</th>
                                            {/* <th className="text-center py-3 px-4 font-semibold">Actions</th> */}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paginatedAssignments.map((assignment, index) => {
                                            const isExpanded = expandedAssignments.has(assignment.id);
                                            const averageScore = calculateAssignmentAverage(assignment);
                                            const submittedCount = assignment.gradebook.filter((value) => value.submitted).length;
                                            const totalStudents = assignment.gradebook.length;
                                            if (assignment.dueDate) {
                                                const dueDate = new Date(assignment.dueDate);
                                                if (assignment.closeAfter! >= 0) dueDate.setDate(dueDate.getDate() + assignment.closeAfter!);
                                                if (new Date() > dueDate) assignment.isOpen = false;
                                                else assignment.isOpen = true;
                                            } else assignment.isOpen = true;
                                            return (
                                                <>
                                                    <tr key={assignment.id} className={`${index % 2 === 0 ? "bg-muted/30" : "bg-background"} no-underline ${!hovering && " hover:underline cursor-pointer"}`} onMouseDown={(e) => {if (e.button === 0 && !hovering) {e.preventDefault(); window.open(`/assignment/test/${assignment.id}/gradebook`, "_blank", "noopener,noreferrer")}}}>
                                                        <td className="py-3 px-4">
                                                            <div className="flex items-center gap-2">
                                                                <Button variant="ghost" size="sm" onClick={(e) => toggleAssignmentExpansion(assignment.id, e)} className="h-6 w-6 p-0" title={isExpanded ? "Hide student grades" : "Show student grades"} onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)}>
                                                                    {isExpanded ? (<ChevronUp className="h-4 w-4" />) : (<ChevronDown className="h-4 w-4" />)}
                                                                </Button>
                                                                <div>
                                                                    <div className="font-medium">{assignment.name}</div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="py-3 px-4 text-sm text-muted-foreground">{assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : "No Due Date"}</td>
                                                        <td className="py-3 px-4">
                                                            <Badge variant="secondary" className="text-xs">{assignment.type}</Badge>
                                                        </td>
                                                        <td className="py-3 px-4 text-right text-sm">
                                                            {averageScore !== null ? (
                                                                <div>
                                                                    <div className="font-medium">{averageScore.toFixed(1)} / {assignment.gradebook[0].pointsPossible}</div>
                                                                    <div className={`text-xs ${getGradeColor((averageScore / assignment.gradebook[0].pointsPossible) * 100)}`}>{((averageScore / assignment.gradebook[0].pointsPossible) * 100).toFixed(1)}%</div>
                                                                </div>
                                                            ) : (
                                                                <span className="text-muted-foreground">—</span>
                                                            )}
                                                        </td>
                                                        <td className="py-3 px-4 text-right text-sm">
                                                            <div className="font-medium">{submittedCount} / {totalStudents}</div>
                                                        </td>
                                                        <td className="py-3 px-4 text-right text-sm">
                                                            <div className="font-medium">{assignment.isOpen ? "Open" : "Closed"}</div>
                                                        </td>
                                                        {/* <td className="py-3 px-4">
                                                            <div className="flex justify-end gap-2">
                                                                {
                                                                    !assignment.isOpen && <Button variant="outline" size="sm" onClick={(e) => handleReopenAssignment(assignment.id, e)} className="h-8 w-8 p-0 cursor-pointer" title="Reopen Assignment">
                                                                        <RotateCcw className="h-4 w-4" />
                                                                    </Button>
                                                                }
                                                                <Button variant="outline" size="sm" onClick={(e) => handleDeleteAssignment(assignment.id, e)} className="h-8 w-8 p-0 text-destructive hover:text-destructive cursor-pointer" title="Delete Assignment">
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                        </td> */}
                                                    </tr>
                                                    {isExpanded && (
                                                        <tr className={`${index % 2 === 0 ? "bg-muted/30" : "bg-background"}`}>
                                                            <td colSpan={7} className="py-0 px-4">
                                                                <div className="border-l-2 border-primary/20 ml-6 pl-4 pb-4">
                                                                    <div className="grid gap-2">
                                                                        {assignment.gradebook.filter((studentGrade) => studentGrade.submitted).map((studentGrade) => (
                                                                            <div key={studentGrade.id} className="flex items-center justify-between py-2 px-3 bg-background/50 rounded-md border">
                                                                                <div className="flex items-center gap-3">
                                                                                    <div className="font-medium text-sm">{studentGrade.name}</div>
                                                                                    <div className="text-xs text-muted-foreground">Submitted: {new Date(studentGrade.submittedAt!).toLocaleDateString("en-US", { month: "long", day: "numeric" }) + " at " + new Date(studentGrade.submittedAt!).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })}</div>
                                                                                </div>
                                                                                <div className="flex items-center gap-2">
                                                                                    <div className="text-sm font-medium">{studentGrade.pointsEarned} / {studentGrade.pointsPossible}</div>
                                                                                    <div className={`text-sm font-semibold ${getGradeColor((studentGrade.pointsEarned / studentGrade.pointsPossible) * 100)}`}>{((studentGrade.pointsEarned / studentGrade.pointsPossible) * 100).toFixed(1)}%</div>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                        {assignment.gradebook.filter((studentGrade) => !studentGrade.submitted).map((studentGrade) => (
                                                                            <div key={studentGrade.id} className="flex items-center justify-between py-2 px-3 bg-background/50 rounded-md border">
                                                                                <div className="flex items-center gap-3">
                                                                                    <div className="font-medium text-sm">{studentGrade.name}</div>
                                                                                    <Badge variant="outline" className="text-xs">Not Submitted</Badge>
                                                                                </div>
                                                                                <div className="flex items-center gap-2">
                                                                                    <span className="text-sm text-muted-foreground">—</span>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                            <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                                <div className="text-sm text-muted-foreground">Showing {startIndex + 1}-{Math.min(endIndex, displayAssignments.length)} of {displayAssignments.length} assignments</div>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="sm" onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1}>
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>
                                    <span className="text-sm">Page {currentPage} of {totalPages}</span>
                                    <Button variant="outline" size="sm" onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages}>
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
            <AlertDialog open={showReopenDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Reopen Assignment</AlertDialogTitle>
                        <AlertDialogDescription>
                            Once you reopen the assignment, all students can attach their roleplay prep work attachments or submit late exams.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => {setShowReopenDialog(false)}}>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => {setShowReopenDialog(false)}}>Continue</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <AlertDialog open={showDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Assignment</AlertDialogTitle>
                        <AlertDialogDescription>
                            Once you delete the assignment, all students can no longer access past materials or see assignment scores. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => {setShowDeleteDialog(false)}}>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => {setShowDeleteDialog(false)}}>Continue</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
