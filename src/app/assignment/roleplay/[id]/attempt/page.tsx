"use client";

import { useState, useRef, use, useEffect, JSX } from "react";

import { FileText, Upload, Paperclip, X, Download, LoaderCircle, CheckIcon, ChevronsUpDownIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { ImageZoom } from "@/components/ui/shadcn-io/image-zoom";
import { QRCode } from "@/components/ui/shadcn-io/qr-code";

import { cn } from "@/lib/utils";
import Image from "next/image";

interface User {
    value: string;
    label: string;
}

interface Attachment {
    name: string;
    size: string;
    type: string;
}

interface AssignmentData {
    id: number;
    title: string;
    course: string;
    instructor: string;
    dueDate: string;
    points: number;
    description: string;
    instructions: string;
    attachments: Attachment[];
    submissionStatus: "pending" | "submitted" | "graded";
    allowedFileTypes: string;
    maxFileSize: string;
}

const users: User[] = [
    { value: "john.doe", label: "John Doe" },
    { value: "jane.smith", label: "Jane Smith" },
    { value: "mike.johnson", label: "Mike Johnson" },
    { value: "sarah.wilson", label: "Sarah Wilson" },
    { value: "david.brown", label: "David Brown" },
    { value: "emily.davis", label: "Emily Davis" },
    { value: "chris.miller", label: "Chris Miller" },
    { value: "lisa.garcia", label: "Lisa Garcia" },
];

const assignmentData: AssignmentData = {
    id: 1,
    title: "Research Paper: Climate Change Impact",
    course: "Environmental Science 201",
    instructor: "Dr. Sarah Johnson",
    dueDate: "2024-02-15T23:59:00",
    points: 100,
    description: "Write a comprehensive research paper analyzing the impact of climate change on coastal ecosystems.",
    instructions: `
    <h3>Assignment Instructions</h3>
    <p>This research paper should be 8-10 pages in length and include the following components:</p>
    <ul>
      <li>Introduction to climate change and coastal ecosystems</li>
      <li>Literature review of recent studies (minimum 8 scholarly sources)</li>
      <li>Analysis of specific case studies</li>
      <li>Discussion of mitigation strategies</li>
      <li>Conclusion and recommendations</li>
    </ul>
    <h4>Formatting Requirements:</h4>
    <ul>
      <li>APA format, 12pt Times New Roman font</li>
      <li>Double-spaced with 1-inch margins</li>
      <li>Include title page and reference list</li>
      <li>Submit as PDF or Word document</li>
    </ul>
  `,
    attachments: [
        { name: "Assignment_Rubric.pdf", size: "245 KB", type: "pdf" },
        { name: "Research_Guidelines.pdf", size: "180 KB", type: "pdf" },
    ],
    submissionStatus: "pending",
    allowedFileTypes: "image/*",
    maxFileSize: "10 MB",
};

function useElementWidth(): [React.RefObject<HTMLButtonElement | null>, number] {
    const elementRef = useRef<HTMLButtonElement>(null);
    const [width, setWidth] = useState<number>(0);
    useEffect(() => {
        const element = elementRef.current;
        if (!element) return;
        const updateWidth = (): void => {
            setWidth(element.offsetWidth);
        };
        updateWidth();
        window.addEventListener("resize", updateWidth);
        return () => window.removeEventListener("resize", updateWidth);
    }, []);
    return [elementRef, width];
}

export default function RoleplayAttemptPage({ params }: { params: Promise<{ id: string }> }): JSX.Element {
    const { id } = use(params); // eslint-disable-line @typescript-eslint/no-unused-vars
    const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
    const [isDragOver, setIsDragOver] = useState<boolean>(false);
    const [uploadProgress, setUploadProgress] = useState<number>(0);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [userSearchOpen, setUserSearchOpen] = useState<boolean>(false);
    const [selectedUser, setSelectedUser] = useState<string>("");
    const [score, setScore] = useState<string>("");
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [elementRef, width] = useElementWidth();

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return "0 Bytes";
        const k: number = 1024;
        const sizes: string[] = ["Bytes", "KB", "MB", "GB"];
        const i: number = Math.floor(Math.log(bytes) / Math.log(k));
        return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    const handleFileSelect = (files: FileList | null): void => {
        if (!files) return;
        const newFiles: File[] = Array.from(files).filter((file: File) => {
            const isValidType: boolean = file.type.startsWith(assignmentData.allowedFileTypes.replace("*", ""));
            const isValidSize: boolean = file.size <= 10 * 1024 * 1024;
            return isValidType && isValidSize;
        });
        setUploadedFiles((prev: File[]) => [...prev, ...newFiles]);
    };

    const handleDragOver = (e: React.DragEvent): void => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent): void => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent): void => {
        e.preventDefault();
        setIsDragOver(false);
        handleFileSelect(e.dataTransfer.files);
    };

    const removeFile = (index: number): void => {
        setUploadedFiles((prev: File[]) => prev.filter((_: File, i: number) => i !== index));
    };

    const handleSubmit = async (): Promise<void> => {
        if (uploadedFiles.length === 0) return;
        setIsSubmitting(true);
        setUploadProgress(0);
        const interval = setInterval(() => {
            setUploadProgress((prev: number) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setIsSubmitting(false);
                    return 100;
                }
                return prev + 10;
            });
        }, 200);
    };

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
                                    <CardTitle className="flex items-center gap-2">Roleplay Resources</CardTitle>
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
                                <CardTitle className="flex items-center gap-2">Submit Roleplay Prep</CardTitle>
                                <CardDescription>Upload your roleplay prep files or take a picture with your phone</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${isDragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
                                    <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                                    <p className="text-sm font-medium mb-1">Drag & drop your files here</p>
                                    <p className="text-xs text-muted-foreground mb-3">or click to browse</p>
                                    <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                                        <Paperclip className="h-4 w-4 mr-2" />
                                        Choose Files
                                    </Button>
                                    <input ref={fileInputRef} type="file" multiple accept={assignmentData.allowedFileTypes} onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFileSelect(e.target.files)} className="hidden" />
                                </div>
                                <Alert>
                                    <AlertDescription className="text-xs">Accepted formats: {assignmentData.allowedFileTypes} • Max size: {assignmentData.maxFileSize}</AlertDescription>
                                </Alert>
                                <Popover open={userSearchOpen} onOpenChange={setUserSearchOpen}>
                                    <PopoverTrigger asChild>
                                        <Button variant="outline" role="combobox" aria-expanded={userSearchOpen} className="w-full justify-between" ref={elementRef}>
                                            {selectedUser ? users.find((user: User) => user.value === selectedUser)?.label : "Select grader..."}
                                            <ChevronsUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="p-0" style={{ width: width + "px" }}>
                                        <Command>
                                            <CommandInput placeholder="Search users..." />
                                            <CommandList>
                                                <CommandEmpty>No users found.</CommandEmpty>
                                                <CommandGroup>
                                                    {users.map((user: User) => (
                                                        <CommandItem key={user.value} value={user.value} onSelect={(currentValue: string) => {
                                                            setSelectedUser(currentValue === selectedUser ? "" : currentValue);
                                                            setUserSearchOpen(false);
                                                        }}>
                                                            <CheckIcon className={cn("mr-2 h-4 w-4", selectedUser === user.value ? "opacity-100" : "opacity-0")} />
                                                            {user.label}
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Input type="number" placeholder="Enter score..." value={score} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setScore(e.target.value)} min="0" max="100" className="flex-1" />
                                        <span className="text-sm text-muted-foreground font-medium">/100</span>
                                    </div>
                                </div>
                                <div className="relative flex items-center">
                                    <div className="flex-grow border-t border-gray-300"></div>
                                    <span className="mx-4 bg-white text-sm text-gray-500 font-medium">OR</span>
                                    <div className="flex-grow border-t border-gray-300"></div>
                                </div>
                                <div className="flex mb-8">
                                    <QRCode data={"/upload/" + assignmentData.id} className="w-64 h-64 flex-grow" />
                                </div>
                                {uploadedFiles.length > 0 && (
                                    <div className="space-y-2">
                                        <p className="text-sm font-medium">Uploaded Files:</p>
                                        {uploadedFiles.map((file: File, index: number) => {
                                            const isImage: boolean = file.type.startsWith("image/");
                                            const fileUrl: string = URL.createObjectURL(file);
                                            return (
                                                <div key={index} className="flex items-center justify-between p-2 border border-border rounded-lg">
                                                    <div className="flex items-center gap-2">
                                                        {isImage ? (
                                                            <ImageZoom>
                                                                <Image alt={file.name} className="h-8 w-8 object-cover rounded cursor-pointer" height={32} src={fileUrl} unoptimized width={32} />
                                                            </ImageZoom>
                                                        ) : (
                                                            <FileText className="h-4 w-4 text-muted-foreground" />
                                                        )}
                                                        <div>
                                                            <p className="text-sm font-medium">{file.name}</p>
                                                            <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                                                        </div>
                                                    </div>
                                                    <Button variant="ghost" size="sm" onClick={() => removeFile(index)}>
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                                {isSubmitting && (
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium">Uploading...</p>
                                            <p className="text-sm text-muted-foreground">{uploadProgress}%</p>
                                        </div>
                                        <Progress value={uploadProgress} className="h-2" />
                                    </div>
                                )}
                                <Button onClick={handleSubmit} disabled={uploadedFiles.length === 0 || isSubmitting || !selectedUser || score.length === 0} className="w-full">
                                    {isSubmitting ? (
                                        <>
                                            <LoaderCircle className="h-4 w-4 mr-2 animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        <>Submit Assignment</>
                                    )}
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
}
