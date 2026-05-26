"use client";

import { useEffect, useState, useContext, JSX } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { NavbarContext } from "@/lib/NavbarProvider";
import { queryAPI } from "@/lib/utils";
import { Assignment } from "../api/types";

export default function AssignmentsPage(): JSX.Element {
    const { setShowNavbar } = useContext(NavbarContext);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(10);

    setShowNavbar(true);

    const handlePageSizeChange = (newPageSize: string): void => {
        setPageSize(parseInt(newPageSize));
        setCurrentPage(1);
    };

    const getGradeColor = (percentage: number): string => {
        if (percentage >= 90) return "text-green-600";
        if (percentage >= 80) return "text-blue-600";
        if (percentage >= 70) return "text-yellow-600";
        if (percentage >= 60) return "text-orange-600";
        if (percentage >= 0) return "text-destructive";
        return "text-black";
    };

    const [allAssignments, setAllAssignments] = useState<(Assignment & {assignedByName: string, name: string, dueDate: string})[]>([]);
    const displayAssignments = allAssignments.filter(assignment => assignment.type[0].toUpperCase() + assignment.type.slice(1) !== "Attendance");
    const totalPages = Math.ceil(displayAssignments.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedAssignments = displayAssignments.slice(startIndex, endIndex);
    
    useEffect(() => {
        async function main() {
            setAllAssignments((await queryAPI("assignments", "all")).assignments as (Assignment & {assignedByName: string, name: string, dueDate: string})[]);
        }
        main();
    }, []);

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold text-foreground">Assignments</h1>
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
                                        <th className="text-left py-3 px-4 font-semibold">Assigned By</th>
                                        <th className="text-right py-3 px-4 font-semibold">Score</th>
                                        <th className="text-right py-3 px-4 font-semibold">Grade</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedAssignments.map((assignment, index) => (
                                        <tr key={assignment.id} className={`${index % 2 === 0 ? "bg-muted/30" : "bg-background"} no-underline hover:underline cursor-pointer`} onMouseDown={(e) => {if (e.button === 0) {e.preventDefault(); window.open(`/assignment/${assignment.type}/${assignment.id}/${assignment.submitted ? "review" : "attempt"}`, "_blank", "noopener,noreferrer")}}}>
                                            <td className="py-3 px-4">
                                                <div className="font-medium">{assignment.name}</div>
                                                {!assignment.submitted && (
                                                    <Badge variant="outline" className="mt-1 text-xs">Not Submitted</Badge>
                                                )}
                                            </td>
                                            <td className="py-3 px-4 text-sm text-muted-foreground">{assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : "No Due Date"}</td>
                                            <td className="py-3 px-4">
                                                <Badge variant="secondary" className="text-xs">{assignment.type[0].toUpperCase() + assignment.type.slice(1)}</Badge>
                                            </td>
                                            <td className="py-3 px-4">{assignment.assignedByName}</td>
                                            <td className="py-3 px-4 text-right text-sm">{assignment.submitted ? assignment.pointsEarned : "—"} / {assignment.pointsPossible}</td>
                                            <td className="py-3 px-4 text-right">
                                                {assignment.submitted ? (
                                                    <span className={`font-semibold ${getGradeColor((assignment.pointsEarned / assignment.pointsPossible) * 100)}`}>{((assignment.pointsEarned / assignment.pointsPossible) * 100).toFixed(1)}%</span>
                                                ) : (
                                                    <span className="text-muted-foreground">—</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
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
    );
}
