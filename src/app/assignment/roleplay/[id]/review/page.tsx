"use client";

import { use, JSX } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageZoom } from "@/components/ui/shadcn-io/image-zoom";

import { FileText, Paperclip, Download } from "lucide-react";

import Link from "next/link";
import Image from "next/image";

interface Attachment {
    name: string;
    size: string;
    type: string;
}

interface SubmittedFile {
    name: string;
    size: string;
    type: string;
    url: string | null;
}

interface AssignmentData {
    id: number;
    title: string;
    course: string;
    instructor: string;
    dueDate: string;
    points: number;
    description: string;
    attachments: Attachment[];
    submissionStatus: string;
    submittedFiles: SubmittedFile[];
}

const assignmentData: AssignmentData = {
    id: 1,
    title: "Research Paper: Climate Change Impact",
    course: "Environmental Science 201",
    instructor: "Dr. Sarah Johnson",
    dueDate: "2024-02-15T23:59:00",
    points: 100,
    description: "Write a comprehensive research paper analyzing the impact of climate change on coastal ecosystems.",
    attachments: [
        { name: "Assignment_Rubric.pdf", size: "245 KB", type: "pdf" },
        { name: "Research_Guidelines.pdf", size: "180 KB", type: "pdf" },
    ],
    submissionStatus: "submitted",
    submittedFiles: [
        {
            name: "roleplay_prep_notes.jpg",
            size: "2.3 MB",
            type: "image/jpeg",
            url: "https://placehold.co/800x600/e2e8f0/64748b?text=Roleplay+Prep+Notes"
        },
        {
            name: "character_sketch.png",
            size: "1.8 MB",
            type: "image/png",
            url: "https://placehold.co/600x800/f1f5f9/475569?text=Character+Sketch"
        },
        {
            name: "research_document.pdf",
            size: "456 KB",
            type: "application/pdf",
            url: null
        },
        {
            name: "scene_diagram.jpg",
            size: "3.1 MB",
            type: "image/jpeg",
            url: "https://placehold.co/1000x700/f8fafc/334155?text=Scene+Diagram"
        }
    ]
};

export default function RoleplayReviewPage({ params }: { params: Promise<{ id: string }> }): JSX.Element {
    const { id } = use(params); // eslint-disable-line @typescript-eslint/no-unused-vars

    return (
        <div className="min-h-screen bg-background">
            <main className="container mx-auto px-4 py-8">
                <div className="grid gap-8 lg:grid-cols-3">
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Roleplay Content</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="border border-border rounded-lg overflow-hidden">
                                    <iframe src="/placeholder.pdf" className="w-full h-96" title="Roleplay Content" />
                                </div>
                            </CardContent>
                        </Card>
                        {assignmentData.attachments.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Paperclip className="h-5 w-5" />
                                        Roleplay Resources
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {assignmentData.attachments.map((attachment: Attachment, index: number) => (
                                            <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                                    <div>
                                                        <p className="font-medium text-sm">{attachment.name}</p>
                                                        <p className="text-xs text-muted-foreground">{attachment.size}</p>
                                                    </div>
                                                </div>
                                                <Button variant="ghost" size="sm">
                                                    <Download className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">Submitted Files</CardTitle>
                                <CardDescription>Your roleplay prep submission</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {assignmentData.submittedFiles.length > 0 && (
                                    <div className="space-y-2">
                                        {assignmentData.submittedFiles.map((file: SubmittedFile, index: number) => {
                                            const isImage: boolean = file.type.startsWith("image/");
                                            return (
                                                <div key={index} className="flex items-center gap-2 p-2 border border-border rounded-lg">
                                                    {isImage && file.url ? (
                                                        <ImageZoom>
                                                            <Image alt={file.name} className="h-8 w-8 object-cover rounded cursor-pointer" height={32} src={file.url} unoptimized width={32} />
                                                        </ImageZoom>
                                                    ) : (
                                                        <FileText className="h-4 w-4 text-muted-foreground" />
                                                    )}
                                                    <div className="flex-1">
                                                        <p className="text-sm font-medium">{file.name}</p>
                                                        <p className="text-xs text-muted-foreground">{file.size}</p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                                <div className="text-center space-y-4 pt-4">
                                    <Link href="/assignments">
                                        <Button variant="outline" className="w-full bg-transparent">Back to Assignments</Button>
                                    </Link>
                                    <Link href="/assignments">
                                        <Button className="w-full mt-3">Unsubmit</Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
}
