"use client";

import { use, useState, JSX } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { Camera, Upload, X, ImageIcon } from "lucide-react";

import Image from "next/image";

export default function ImageUploadPage({ params }: { params: Promise<{ id: string }> }): JSX.Element {
    const { id } = use(params); // eslint-disable-line @typescript-eslint/no-unused-vars
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [isDragOver, setIsDragOver] = useState<boolean>(false);

    const handleFileSelect = (files: FileList | null): void => {
        if (!files) return;

        const newFiles = Array.from(files).filter((file) => file.type.startsWith("image/"));
        setSelectedFiles((prev) => [...prev, ...newFiles]);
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
        setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <div className="w-full max-w-2xl space-y-6">
                <Card className={`border-2 border-dashed transition-colors ${isDragOver ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"}`} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
                    <CardContent className="p-12 text-center">
                        <div className="flex flex-col items-center gap-4">
                            <div className="flex gap-2">
                                <Camera className="h-12 w-12 text-muted-foreground" />
                                <Upload className="h-12 w-12 text-muted-foreground" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-semibold text-foreground">Upload Images</h3>
                                <p className="text-muted-foreground">Drag and drop images here, or click to select from camera/gallery</p>
                            </div>
                            <div className="flex gap-3">
                                <Button variant="outline" onClick={() => document.getElementById("camera-input")?.click()} className="flex items-center gap-2">
                                    <Camera className="h-4 w-4" />
                                    Take Photo
                                </Button>
                                <Button variant="outline" onClick={() => document.getElementById("gallery-input")?.click()} className="flex items-center gap-2">
                                    <ImageIcon className="h-4 w-4" />
                                    Choose Files
                                </Button>
                            </div>
                            <input id="camera-input" type="file" accept="image/*" capture="environment" multiple className="hidden" onChange={(e) => handleFileSelect(e.target.files)} />
                            <input id="gallery-input" type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFileSelect(e.target.files)} />
                        </div>
                    </CardContent>
                </Card>
                {selectedFiles.length > 0 && (
                    <Card>
                        <CardContent>
                            <h4 className="font-semibold text-foreground mb-4">Selected Images ({selectedFiles.length})</h4>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
                                {selectedFiles.map((file, index) => (
                                    <div key={index} className="relative group">
                                        <div className="aspect-square bg-muted rounded-lg overflow-hidden relative">
                                            <Image src={URL.createObjectURL(file) || "/placeholder.svg"} alt={`Preview ${index + 1}`} fill={true} className="relative object-cover" />
                                        </div>
                                        <Button variant="destructive" size="sm" className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeFile(index)}>
                                            <X className="h-3 w-3" />
                                        </Button>
                                        <p className="text-xs text-muted-foreground mt-1 truncate">{file.name}</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}
                <div className="flex justify-center">
                    <Button disabled={selectedFiles.length === 0} size="lg" className="px-8">Submit Images ({selectedFiles.length})</Button>
                </div>
            </div>
        </div>
    );
}
