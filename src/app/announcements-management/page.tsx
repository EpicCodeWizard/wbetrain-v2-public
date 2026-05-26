"use client";

import { ChangeEvent, FormEvent, useEffect, useState, JSX } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

import { Edit, Plus, Search, Trash2 } from "lucide-react";

import { Announcement } from "@/app/api/types";
import { queryAPI, generateID } from "@/lib/utils";
import { Editor } from "@tiptap/core";

interface TemporaryAnnouncement {
    type: "info" | "warning" | "success" | "destructive";
    title: string;
    message: string;
    status: "active" | "inactive";
}

function HTMLToText(html: string): string {
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.textContent || div.innerText || "";
}

export default function ManageAnnouncementsPage(): JSX.Element {
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
    const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
    const [formData, setFormData] = useState<TemporaryAnnouncement>({
        type: "info",
        title: "",
        message: "",
        status: "active",
    });
    const [text, setText] = useState<string>("");

    const filteredAnnouncements: Announcement[] = announcements.filter(
        (announcement: Announcement) =>
            announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            announcement.message.toLowerCase().includes(searchTerm.toLowerCase()),
    );

    const resetForm = (): void => {
        setFormData({
            type: "info",
            title: "",
            message: "",
            status: "active",
        });
        setEditingAnnouncement(null);
    };

    const handleSubmit = (e: FormEvent): void => {
        e.preventDefault();
        const now: string = new Date().toISOString();
        if (editingAnnouncement) {
            setAnnouncements((prev: Announcement[]) =>
                prev.map((announcement: Announcement) =>
                    announcement.id === editingAnnouncement.id ? { ...announcement, ...formData, updatedAt: now } : announcement,
                ),
            );
        } else {
            const newAnnouncement: Announcement = {
                id: generateID(),
                ...formData,
                updatedAt: now,
            };
            setAnnouncements((prev: Announcement[]) => [...prev, newAnnouncement]);
        }
        resetForm();
        setIsDialogOpen(false);
    };

    const handleEdit = (announcement: Announcement): void => {
        setEditingAnnouncement(announcement);
        setFormData({
            type: announcement.type,
            title: announcement.title,
            message: announcement.message,
            status: announcement.status,
        });
        setIsDialogOpen(true);
    };

    const handleDelete = (id: string): void => {
        setAnnouncements((prev: Announcement[]) => prev.filter((announcement: Announcement) => announcement.id !== id));
    };

    const getTypeBadge = (type: string): string => {
        const variants: Record<string, string> = {
            info: "bg-blue-100 text-blue-800 border-blue-200",
            warning: "bg-yellow-100 text-yellow-800 border-yellow-200",
            success: "bg-green-100 text-green-800 border-green-200",
            destructive: "bg-red-100 text-red-800 border-red-200",
        };
        return variants[type as keyof typeof variants] || variants.info;
    };

    useEffect(() => {
        async function main() {
            setAnnouncements((await queryAPI("announcements", "get")).announcements as Announcement[]);
            setLoading(false);
        }
        main();
    }, []);

    useEffect(() => {
        async function main() {
            if (loading) return;
            await queryAPI("announcements", "update", { announcements });
        }
        main();
    }, [announcements]); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div className="min-h-screen bg-background">
            <header className="sticky top-0 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
                <div className="container mx-auto px-4 pt-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold text-foreground">Announcement Management</h1>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Search announcements..."
                                    value={searchTerm}
                                    onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                                    className="pl-10 w-64"
                                />
                            </div>
                            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button onClick={resetForm} className="bg-primary hover:bg-primary/90">
                                        <Plus className="h-4 w-4 mr-2" />
                                        Create Announcement
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl overflow-y-scroll max-h-screen">
                                    <DialogHeader>
                                        <DialogTitle>{editingAnnouncement ? "Edit Announcement" : "Create New Announcement"}</DialogTitle>
                                    </DialogHeader>
                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="title">Title<span className="text-red-500 ml-[-4px]">*</span></Label>
                                            <Input
                                                id="title"
                                                value={formData.title}
                                                onChange={(e: ChangeEvent<HTMLInputElement>) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                                                placeholder="Enter announcement title..."
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="message">Message<span className="text-red-500 ml-[-4px]">*</span></Label>
                                            <RichTextEditor
                                                value={formData.message}
                                                onChange={(editor: Editor) => {
                                                    setFormData((prev) => ({ ...prev, message: editor.getHTML() }));
                                                    setText(editor.getText());
                                                }}
                                                placeholder="Enter announcement message..."
                                            />
                                        </div>
                                        <div className="flex flex-cols-2 gap-4">
                                            <div className="space-y-2 flex-1">
                                                <Label htmlFor="status">Status</Label>
                                                <Select
                                                    value={formData.status}
                                                    onValueChange={(value: "active" | "inactive") => setFormData((prev) => ({ ...prev, status: value }))}
                                                >
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="active">Active</SelectItem>
                                                        <SelectItem value="inactive">Inactive</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-2 flex-1">
                                                <Label htmlFor="type">Type<span className="text-red-500 ml-[-4px]">*</span></Label>
                                                <Select
                                                    value={formData.type}
                                                    onValueChange={(value: "info" | "warning" | "success" | "destructive") => setFormData((prev) => ({ ...prev, type: value }))}
                                                >
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="info">Info</SelectItem>
                                                        <SelectItem value="warning">Warning</SelectItem>
                                                        <SelectItem value="success">Success</SelectItem>
                                                        <SelectItem value="destructive">Alert</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                        <div className="flex justify-end gap-3">
                                            <Button type="button" variant="outline" onClick={() => { resetForm(); setIsDialogOpen(false) }}>
                                                Cancel
                                            </Button>
                                            <Button type="submit" className="bg-primary hover:bg-primary/90" disabled={!editingAnnouncement && (formData.title.length === 0 || text.length === 0)}>
                                                {editingAnnouncement ? "Update" : "Create"} Announcement
                                            </Button>
                                        </div>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </div>
                </div>
            </header>
            <main className="container mx-auto px-4 py-8">
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Type</TableHead>
                                <TableHead>Title</TableHead>
                                <TableHead>Message</TableHead>
                                <TableHead>Last Modified</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredAnnouncements.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                                        No announcements found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredAnnouncements.map((announcement: Announcement) => (
                                    <TableRow key={announcement.id} className="hover:bg-muted/50">
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Badge className={getTypeBadge(announcement.type)}>{announcement.type}</Badge>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-medium max-w-48">
                                            <div className="truncate" title={announcement.title}>
                                                {announcement.title}
                                            </div>
                                        </TableCell>
                                        <TableCell className="max-w-64">
                                            <div className="truncate text-muted-foreground" title={announcement.message}>
                                                {HTMLToText(announcement.message)}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">
                                            {new Date(announcement.updatedAt).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={announcement.status === "active" ? "default" : "secondary"}>
                                                {announcement.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleEdit(announcement)}
                                                    className="h-8 w-8 p-0"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDelete(announcement.id)}
                                                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </main>
        </div>
    );
}
