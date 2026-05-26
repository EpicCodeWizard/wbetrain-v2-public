"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tags, TagsContent, TagsEmpty, TagsGroup, TagsInput, TagsItem, TagsList, TagsTrigger, TagsValue } from "@/components/ui/shadcn-io/tags";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { restrictToVerticalAxis, restrictToParentElement } from "@dnd-kit/modifiers";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { Search, Plus, BookOpen, Users, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, GripVertical, X, Calendar as CalendarIcon, CheckIcon, Trash } from "lucide-react";

import { add, format } from "date-fns";
import { cn, generateID, queryAPI } from "@/lib/utils";

import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";


import { useContext } from "react"
import { NavbarContext } from "@/lib/NavbarProvider"

type SortField = "missed" | "attempted" | "occurrences" | null;
type SortDirection = "asc" | "desc" | null;
type SelectedItem = { type: "question"; id: string; data: any } | { type: "set"; id: string; data: any; expanded?: boolean }; // eslint-disable-line @typescript-eslint/no-explicit-any

const SortableItem = ({
  id,
  item,
  onRemove,
  onToggleExpansion,
  onRemoveQuestion,
  questionBank,
}: {
  id: string
  item: SelectedItem
  onRemove: (id: string, type: "question" | "set") => void
  onToggleExpansion?: (setId: string) => void
  onRemoveQuestion?: (setId: string, questionId: string) => void
  questionBank: any[] // eslint-disable-line @typescript-eslint/no-explicit-any
}) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: id });
  const style = { transform: transform ? CSS.Transform.toString(transform)!.split(" ").slice(0, -1).join(" ") + " scaleY(1)" : "", transition, backgroundColor: "#fdfdfd" };
  const isCursorGrabbing = attributes["aria-pressed"];

  if (item.type === "question") {
    return (
      <div ref={setNodeRef} style={style} className="flex items-center gap-3 p-3 border rounded-lg">
        <GripVertical
          {...attributes}
          {...listeners}
          className={`h-4 w-4 text-muted-foreground ${isCursorGrabbing ? "cursor-grabbing" : "cursor-grab"}`}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="secondary" className="text-xs">
              Question
            </Badge>
            <Badge variant="outline" className="text-xs">
              {item.data.cluster}
            </Badge>
          </div>
          <p className="text-sm truncate" title={item.data.question}>
            {item.data.question}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => onRemove(item.id, "question")}>
          <X className="h-4 w-4" />
        </Button>
      </div>
    )
  } else {
    return (
      <div ref={setNodeRef} style={style} className="border rounded-lg">
        <div className="flex items-center gap-3 p-3">
          <GripVertical
            {...attributes}
            {...listeners}
            className={`h-4 w-4 text-muted-foreground ${isCursorGrabbing ? "cursor-grabbing" : "cursor-grab"}`}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="secondary" className="text-xs">
                Set
              </Badge>
              <Badge variant="outline" className="text-xs">
                {item.data.cluster}
              </Badge>
            </div>
            <button
              onClick={() => onToggleExpansion?.(item.id)}
              className="text-sm font-medium hover:underline text-left"
            >
              {item.data.name}
            </button>
            <p className="text-xs text-muted-foreground">{item.data.questionIDs.length} questions</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onToggleExpansion?.(item.id)} className="mr-2">
            {(item.expanded && !isCursorGrabbing) ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onRemove(item.id, "set")}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {(item.expanded && !isCursorGrabbing) && (
          <div className="border-t bg-background/50">
            {item.data.questionIDs.map((questionId: string) => {
              const question = questionBank.find((q) => q.id === questionId)
              if (!question) return null
              return (
                <div
                  key={`set-${item.id}-q-${questionId}`}
                  className="flex items-center gap-3 p-3 pl-12 border-b last:border-b-0"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate" title={question.question}>
                      {question.question}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => onRemoveQuestion?.(item.id, questionId)}>
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }
}

import { BaseResource, CreatedAssignment, Question, Resource, TestResource } from "@/app/api/types";
import { CommandEmpty } from "@/components/ui/command";
import Link from "next/link";

export default function CreatePage() {
  const { setShowNavbar } = useContext(NavbarContext)
  setShowNavbar(true)

  /**
   * All of the states below must be synced to foreign auth
   */
  const [filterCluster, setFilterCluster] = useState("");
  const [filterEvent, setFilterEvent] = useState("");
  const [users, setUsers] = useState<{ id: string, name: string, email: string }[]>([]);
  const [prebuiltSets, setPrebuiltSets] = useState<(BaseResource & TestResource)[]>([]);
  const [questionBank, setQuestionBank] = useState<(Question & {missed: number; attempted: number })[]>([]);
  useEffect(() => {
    async function main() {
      const { cluster, event } = await queryAPI("user", "get-personal-information");
      setFilterCluster(cluster.length > 0 ? cluster : "all");
      setFilterEvent(event.length > 0 ? event : "all");
    }
    async function main2() {
      setQuestionBank((await queryAPI("assignments", "get-questions")).questions);
    }
    async function main3() {
      setPrebuiltSets((await queryAPI("assignments", "get-resources")).resources.filter((val: Resource) => val.type === "test"));
    }
    main();
    main2();
    main3();
  }, []);

  const [testTitle, setTestTitle] = useState("");
  const [timeLimit, setTimeLimit] = useState(90);
  const [isTimeLimit, setIsTimeLimit] = useState<boolean>(false);
  const [prevTimeLimit, setPrevTimeLimit] = useState(90);
  const [dueDate, setDueDate] = useState("23:59");
  const [prevDueDate, setPrevDueDate] = useState("23:59");
  const [closeOption, setCloseOption] = useState("days");
  const [closeDays, setCloseDays] = useState("7");
  const [prevCloseDays, setPrevCloseDays] = useState("7");
  // const [latePenalty, setLatePenalty] = useState("10");
  const latePenalty = "10";
  // const [prevLatePenalty, setPrevLatePenalty] = useState("10");
  const [isLocked, setIsLocked] = useState<boolean>(true);
  const [isDueDate, setIsDueDate] = useState<boolean>(false);
  // const [canPauseResume, setCanPauseResume] = useState<boolean>(true);
  const canPauseResume = true;


  const [roleplayName, setRoleplayName] = useState("");
  const [roleplaySelected, setRoleplaySelected] = useState<string[]>([]);
  const roleplayHandleRemove = (value: string) => {
    if (!roleplaySelected.includes(value)) {
      return;
    }
    setRoleplaySelected((prev) => prev.filter((v) => v !== value));
  };
  const roleplayHandleSelect = (value: string) => {
    if (roleplaySelected.includes(value)) {
      roleplayHandleRemove(value);
      return;
    }
    setRoleplaySelected((prev) => [...prev, value]);
  };
  const [roleplayUnsubmit, setRoleplayUnsubmit] = useState<boolean | "indeterminate">(false);
  const [roleplayDate, setRoleplayDate] = useState<Date>(add(new Date(), { days: 7 }));
  const [roleplayIsDueDate, setRoleplayIsDueDate] = useState<boolean | "indeterminate">(false);
  const [roleplayDueDate, setRoleplayDueDate] = useState("23:59");
  const [roleplayPrevDueDate, setRoleplayPrevDueDate] = useState("23:59");
  const [roleplayCloseOption, setRoleplayCloseOption] = useState("days");
  const roleplayHandleCloseOptionChange = (value: string) => {
    setRoleplayCloseOption(value);
    if (value !== "days") {
      setRoleplayCloseDays("");
    } else {
      setRoleplayCloseDays("7");
    }
  }
  const [roleplayCloseDays, setRoleplayCloseDays] = useState("7");
  const [roleplayPrevCloseDays, setRoleplayPrevCloseDays] = useState("7");
  const [selectedRoleplayId, setSelectedRoleplayId] = useState<string | null>(null);
  const [roleplaySearchTerm, setRoleplaySearchTerm] = useState("");
  const [filterSource, setFilterSource] = useState("all");
  const [roleplaysCurrentPage, setRoleplaysCurrentPage] = useState(1);
  const [roleplaysPerPage] = useState(12);
  const roleplayBank = [
    {
      id: "1",
      question: "How do I create a roleplay?",
      category: "Roleplay",
      event: "BFS",
      source: "User",
    },
    {
      id: "2",
      question: "What are the rules for roleplay?",
      category: "Roleplay",
      event: "BFS",
      source: "User",
    },
    {
      id: "3",
      question: "How do I join a roleplay?",
      category: "Roleplay",
      event: "BFS",
      source: "User",
    },
    {
      id: "4",
      question: "How do I create a roleplay?",
      category: "Roleplay",
      event: "BFS",
      source: "User",
    },
    {
      id: "5",
      question: "What are the rules for roleplay?",
      category: "Roleplay",
      event: "BFS",
      source: "User",
    },
    {
      id: "6",
      question: "How do I join a roleplay?",
      category: "Roleplay",
      event: "BFS",
      source: "User",
    },
    {
      id: "7",
      question: "How do I create a roleplay?",
      category: "Roleplay",
      event: "BFS",
      source: "User",
    },
    {
      id: "8",
      question: "What are the rules for roleplay?",
      category: "Roleplay",
      event: "BFS",
      source: "User",
    },
    {
      id: "9",
      question: "How do I join a roleplay?",
      category: "Roleplay",
      event: "BFS",
      source: "User",
    },
    {
      id: "10",
      question: "How do I create a roleplay?",
      category: "Roleplay",
      event: "BFS",
      source: "User",
    },
    {
      id: "11",
      question: "What are the rules for roleplay?",
      category: "Roleplay",
      event: "BFS",
      source: "User",
    },
    {
      id: "12",
      question: "How do I join a roleplay?",
      category: "Roleplay",
      event: "BFS",
      source: "User",
    },
  ];
  const filteredRoleplays = roleplayBank.filter((roleplay) => {
    const matchesSearch = roleplay.question.toLowerCase().includes(roleplaySearchTerm.toLowerCase()) || roleplay.category.toLowerCase().includes(roleplaySearchTerm.toLowerCase());
    const matchesEvent = filterEvent === "all" || roleplay.event === filterEvent;
    const matchesCategory = filterSource === "all" || roleplay.source === filterSource;

    return matchesSearch && matchesEvent && matchesCategory;
  });
  const roleplaysTotalPages = Math.ceil(filteredRoleplays.length / roleplaysPerPage);
  const roleplaysStartIndex = (roleplaysCurrentPage - 1) * roleplaysPerPage;
  const paginatedRoleplays = filteredRoleplays.slice(roleplaysStartIndex, roleplaysStartIndex + roleplaysPerPage);


  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterLevel, setFilterLevel] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);

  const [setsCurrentPage, setSetsCurrentPage] = useState(1);
  const [setsPerPage] = useState(12);

  const [sortField, setSortField] = useState<SortField>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  const [setsSearchTerm, setSetsSearchTerm] = useState("");

  const [activeTab, setActiveTab] = useState("prebuilt");
  // const [activeMainTab, setActiveMainTab] = useState("test");
  const activeMainTab = "test";
  const [pendingQuestions, setPendingQuestions] = useState<string[]>([]);
  const [pendingSets, setPendingSets] = useState<string[]>([]);

  const filteredQuestions = questionBank.filter((question) => {
    const matchesSearch = question.question.toLowerCase().includes(searchTerm.toLowerCase()) || question.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCluster = filterCluster === "all" || question.cluster === filterCluster;
    const matchesCategory = filterCategory === "all" || question.category === filterCategory;
    const matchesLevel = filterLevel === "all" || question.source.toLowerCase().startsWith(filterLevel);

    return matchesSearch && matchesCluster && matchesCategory && matchesLevel;
  });

  useEffect(() => {setPendingQuestions([])}, [filterCategory, filterCluster, filterLevel]);

  const sortedQuestions = [...filteredQuestions].sort((a: (typeof questionBank)[number], b: (typeof questionBank)[number]) => {
    if (!sortField || !sortDirection) return 0;

    const aValue = a[sortField];
    const bValue = b[sortField];

    if (sortDirection === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const totalPages = Math.ceil(sortedQuestions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedQuestions = sortedQuestions.slice(startIndex, startIndex + itemsPerPage);

  const filteredSets = prebuiltSets.filter((set) => {
    const matchesSearch = set.name.toLowerCase().includes(setsSearchTerm.toLowerCase());
    const matchesCluster = filterCluster === "all" || set.cluster === filterCluster;
    return matchesSearch && matchesCluster;
  });

  const setsTotalPages = Math.ceil(filteredSets.length / setsPerPage);
  const setsStartIndex = (setsCurrentPage - 1) * setsPerPage;
  const paginatedSets = filteredSets.slice(setsStartIndex, setsStartIndex + setsPerPage);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else if (sortDirection === "desc") {
        setSortDirection(null);
        setSortField(null);
      } else {
        setSortDirection("asc");
      }
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  }

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <div><ChevronUp className="h-4 w-4 mb-[-5px]" /><ChevronDown className="h-4 w-4" /></div>;
    if (sortDirection === "asc") return <ChevronUp className="h-4 w-4" />;
    if (sortDirection === "desc") return <ChevronDown className="h-4 w-4" />;
    return null;
  }

  const togglePendingQuestionSelection = (questionId: string) => {
    setPendingQuestions((prev) => (prev.includes(questionId) ? prev.filter((id) => id !== questionId) : [...prev, questionId]));
  }

  const togglePendingSetSelection = (setId: string) => {
    setPendingSets((prev) => (prev.includes(setId) ? prev.filter((id) => id !== setId) : [...prev, setId]));
  }

  const addPendingToTest = () => {
    if (activeTab === "individual") {
      const newQuestions = pendingQuestions.map((id) => {
        const question = questionBank.find((q) => q.id === id);
        return {
          type: "question" as const,
          id,
          data: question,
        };
      });
      setSelectedItems((prev) => [...prev, ...newQuestions]);
      setPendingQuestions([]);
    } else {
      const newSets = pendingSets.map((id) => {
        const set = prebuiltSets.find((s) => s.id === id);
        return {
          type: "set" as const,
          id,
          data: set,
          expanded: false,
        };
      });
      setSelectedItems((prev) => [...prev, ...newSets]);
      setPendingSets([]);
    }
  }

  const handleCloseOptionChange = (value: string) => {
    setCloseOption(value);
    if (value !== "days") {
      setCloseDays("");
    } else {
      setCloseDays("7");
    }
  }

  const handleSelectAllCurrentPage = (checked: boolean) => {
    if (checked) {
      const currentPageIds = paginatedQuestions.map((q) => q.id);
      setPendingQuestions((prev) => [...new Set([...prev, ...currentPageIds])]);
    } else {
      const currentPageIds = paginatedQuestions.map((q) => q.id);
      setPendingQuestions((prev) => prev.filter((id) => !currentPageIds.includes(id)));
    }
  }

  const isAllCurrentPageSelected = paginatedQuestions.length > 0 && paginatedQuestions.every((q) => pendingQuestions.includes(q.id));

  const removeSelectedItem = (id: string, type: "question" | "set") => {
    setSelectedItems((prev) => prev.filter((item) => !(item.id === id && item.type === type)));
  }

  const toggleSetExpansion = (setId: string) => {
    setSelectedItems((prev) => prev.map((item) => (item.type === "set" && item.id === setId ? { ...item, expanded: !item.expanded } : item)));
  }

  const removeQuestionFromSet = (setId: string, questionId: string) => {
    setSelectedItems((prev) => {
      return prev.map((item) => {
        if (item.type === "set" && item.id === setId) {
          const updatedData = {
            ...item.data,
            questionIDs: item.data.questionIDs.filter((id: string) => id !== questionId),
          };

          if (updatedData.questionIDs.length === 0) {
            return null;
          }

          return { ...item, data: updatedData };
        }
        return item;
      }).filter(Boolean) as SelectedItem[];
    });
  }

  const [date, setDate] = useState<Date>(add(new Date(), { days: 7 }));

  const [selected, setSelected] = useState<string[]>([]);
  const handleRemove = (value: string) => {
    if (!selected.includes(value)) {
      return;
    }
    setSelected((prev) => prev.filter((v) => v !== value));
  };
  const handleSelect = (value: string) => {
    if (selected.includes(value)) {
      handleRemove(value);
      return;
    }
    setSelected((prev) => [...prev, value]);
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
    const { active, over } = event;

    if (active.id !== over.id) {
      const oldIndex = selectedItems.findIndex((item) => `${item.type}-${item.id}` === active.id);
      const newIndex = selectedItems.findIndex((item) => `${item.type}-${item.id}` === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const newItems = [...selectedItems];
        const [moved] = newItems.splice(oldIndex, 1);
        newItems.splice(newIndex, 0, moved);
        setSelectedItems(newItems);
      }
    }
  }

  const selectedQuestionCount = selectedItems.filter((item) => item.type === "question").length;
  const selectedSetCount = selectedItems.filter((item) => item.type === "set").length;
  const isQuestionSelected = (id: string) => selectedItems.some((item) => item.type === "question" && item.id === id);
  const isSetSelected = (id: string) => selectedItems.some((item) => item.type === "set" && item.id === id);

  const finalData: CreatedAssignment = {
    id: "",
    name: testTitle,
    timeLimit: !isTimeLimit ? timeLimit*60 : -1,
    dueDate: !isDueDate ? date.toISOString() : null,
    dueTime: !isDueDate ? dueDate : null,
    closeAfter: !isDueDate ? { immediately: 0, never: -1, days: parseInt(closeDays) }[closeOption]! : null,
    latePenalty: !isDueDate ? parseInt(latePenalty) : null,
    assignedUsers: selected.map((name) => users.find((value) => value.name == name)!.id),
    isLocked,
    canPause: canPauseResume,
    isOpen: true,
    type: "test",
    questions: selectedItems.flatMap((value) => value.type === "set" ? value.data.questionIDs : value.id)
  };

  const finalRoleplayData = {
    title: roleplayName,
    assignedUsers: roleplaySelected,
    dueDate: roleplayDate,
    dueTime: roleplayDueDate,
    closeAfter: { immediately: 0, never: -1, days: parseInt(roleplayCloseDays) }[roleplayCloseOption],
    isDueDate: roleplayIsDueDate,
    selectedRoleplay: selectedRoleplayId,
    canUnsubmit: roleplayUnsubmit
  };

  useEffect(() => {
    async function main() {
      setUsers((await queryAPI("users", "get")).users);
    }
    main();
  }, []);

  const [searchValue, setSearchValue] = useState("");

  return (
    <>
      <div className="container mx-auto p-6 max-w-7xl">
        <div className="mb-6">
          <Tabs value={activeMainTab}> {/* onValueChange={setActiveMainTab} */}
            <TabsList className="grid w-full h-full grid-cols-2">
              <TabsTrigger value="test">
                <h1 className="font-bold text-xl md:text-2xl lg:text-3xl">Create Test</h1>
              </TabsTrigger>
              <TabsTrigger value="roleplay" className="cursor-not-allowed opacity-50">
                <h1 className="font-bold text-xl md:text-2xl lg:text-3xl">Create Roleplay <span className="text-lg">(coming soon)</span></h1>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {
          activeMainTab === "test" ? (
            <>
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    Test Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="space-y-4">
                      <div>
                        <Label>Name<span className="text-red-500 ml-[-4px]" >*</span></Label>
                        <Input
                          id="test-title"
                          placeholder="Enter test name..."
                          value={testTitle}
                          onChange={(e) => setTestTitle(e.target.value)}
                          className="mt-1"
                        />
                      </div>

                      <div>
                        <Label className="flex items-center gap-2">
                          Time Limit - Minutes<span className="text-red-500 ml-[-4px]" >*</span>
                        </Label>
                        <Input
                          id="time-limit"
                          type="number"
                          placeholder="e.g., 60"
                          value={!isTimeLimit ? timeLimit : ""}
                          disabled={isTimeLimit as unknown as true | false}
                          onChange={(e) => setTimeLimit(parseInt(e.target.value))}
                          min={0}
                          className="mt-1"
                          onFocus={(e) => {setPrevTimeLimit(parseInt(e.target.value))}}
                          onBlur={(e) => {(parseInt(e.target.value) >= 0) ? setTimeLimit(parseInt(e.target.value)) : setTimeLimit(prevTimeLimit)}} // eslint-disable-line @typescript-eslint/no-unused-expressions
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox id="untimed" checked={isTimeLimit} onCheckedChange={(value) => setIsTimeLimit(value as unknown as true | false)} />
                        <Label htmlFor="untimed" className="flex items-center gap-2">
                          No Time Limit
                        </Label>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Label className="flex items-center gap-2">
                          Due Date<span className="text-red-500 ml-[-4px]" >*</span>
                        </Label>
                        <div className="flex items-center justify-between space-x-4">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "mt-1 flex-1 justify-start text-left font-normal",
                                  !date && "text-muted-foreground"
                                )}
                                disabled={isDueDate as unknown as true | false}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date && !isDueDate ? format(date, "PPP") : <span>Select a date...</span>}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar mode="single" selected={date} onSelect={(d) => { if (d) setDate(d!); (d && new Date(d).toDateString() === new Date().toDateString() ? (dueDate && dueDate > new Date().toTimeString().slice(0, 5)) : true) ? setDueDate(dueDate) : setDueDate("23:59"); }} autoFocus disabled={(date) => date <= add(new Date(), { days: -1 })} /> {/* eslint-disable-line @typescript-eslint/no-unused-expressions */}
                            </PopoverContent>
                          </Popover>
                          <Input
                            type="time"
                            value={!isDueDate ? dueDate : ""}
                            onChange={(e) => setDueDate(e.target.value)}
                            className="flex-1 mt-1"
                            placeholder="HH:MM"
                            disabled={isDueDate as unknown as true | false}
                            min={date && new Date(date).toDateString() === new Date().toDateString() ? new Date().toTimeString().slice(0, 5) : "00:00"}
                            onFocus={(e) => {setPrevDueDate(e.target.value)}}
                            onBlur={(e) => (date && new Date(date).toDateString() === new Date().toDateString() ? (dueDate && dueDate > new Date().toTimeString().slice(0, 5)) : true) ? setDueDate(e.target.value) : setDueDate(prevDueDate)}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between space-x-4">
                        <div className="w-1/2">
                          <Label className="w-full">Allow Late Submissions<span className="text-red-500 ml-[-4px]" >*</span></Label>
                          <Select value={!isDueDate ? closeOption : "immediately"} onValueChange={handleCloseOptionChange} disabled={isDueDate as unknown as true | false}>
                            <SelectTrigger className="mt-1 w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="immediately" className="cursor-pointer">Never</SelectItem>
                              <SelectItem value="days" className="cursor-pointer">Up to __ days late</SelectItem>
                              <SelectItem value="never" className="cursor-pointer">Always</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Input
                          type="number"
                          placeholder="Number of days"
                          value={!isDueDate ? closeDays : ""}
                          onChange={(e) => setCloseDays(e.target.value)}
                          className="mt-4 w-1/2"
                          disabled={closeOption !== "days" || isDueDate as unknown as true | false}
                          min={0}
                          onFocus={(e) => {setPrevCloseDays(e.target.value)}}
                          onBlur={(e) => {parseInt(e.target.value) >= 0 ? setCloseDays(e.target.value) : setCloseDays(prevCloseDays)}} // eslint-disable-line @typescript-eslint/no-unused-expressions
                        />
                      </div>

                      {/* <div>
                        <Label>Late Penalty (%)<span className="text-red-500 ml-[-4px]" >*</span></Label>
                        <Input
                          id="late-penalty"
                          type="number"
                          placeholder="e.g., 10"
                          value={!isDueDate ? latePenalty : ""}
                          onChange={(e) => setLatePenalty(e.target.value)}
                          className="mt-1"
                          disabled={isDueDate as unknown as true | false || closeOption === "immediately"}
                          min={0}
                          max={100}
                          onFocus={(e) => {setPrevLatePenalty(e.target.value)}}
                          onBlur={(e) => {parseInt(e.target.value) >= 0 && parseInt(e.target.value) <= 100 ? setLatePenalty(e.target.value) : setLatePenalty(prevLatePenalty)}} // eslint-disable-line @typescript-eslint/no-unused-expressions
                        />
                      </div> */}

                      <div className="flex items-center space-x-2">
                        <Checkbox id="due-date" checked={isDueDate} onCheckedChange={(value) => setIsDueDate(value as unknown as true | false)} />
                        <Label htmlFor="due-date" className="flex items-center gap-2">
                          No Due Date
                        </Label>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Label className="flex items-center gap-2">
                          Assign To<span className="text-red-500 ml-[-4px]" >*</span>
                        </Label>
                        <div className="relative mt-1">
                          <Tags>
                            <TagsTrigger>
                              {selected.map((tag) => (
                                <TagsValue key={tag} onRemove={() => handleRemove(tag)}>
                                  {users.find((t) => t.name === tag)?.name}
                                </TagsValue>
                              ))}
                            </TagsTrigger>
                            <TagsContent filter={(value) => value.toLowerCase().includes(searchValue.toLowerCase()) ? 1 : 0}>
                              <TagsInput value={searchValue} onValueChange={setSearchValue} />
                              <TagsList>
                                <TagsEmpty>
                                  <CommandEmpty>No users found.</CommandEmpty>
                                </TagsEmpty>
                                <TagsGroup>
                                  {users.map((user) => (
                                    <TagsItem key={user.name} onSelect={handleSelect} value={user.name}>
                                      <div className="flex flex-col items-start">
                                        <div>
                                          <span>{user.name.slice(0, user.name.toLowerCase().indexOf(searchValue))}</span>
                                          <span className="bg-yellow-200">{user.name.slice(user.name.toLowerCase().indexOf(searchValue), user.name.toLowerCase().indexOf(searchValue)+searchValue.length)}</span>
                                          <span>{user.name.slice(user.name.toLowerCase().indexOf(searchValue)+searchValue.length)}</span>
                                        </div>
                                        <span className="text-xs text-muted-foreground">{user.email}</span>
                                      </div>
                                      {selected.includes(user.name) && <CheckIcon className="text-muted-foreground" size={14} />}
                                    </TagsItem>
                                  ))}
                                </TagsGroup>
                              </TagsList>
                            </TagsContent>
                          </Tags>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox id="locked" checked={isLocked} onCheckedChange={(value) => setIsLocked(value as unknown as true | false)} />
                        <Label htmlFor="locked" className="flex items-center gap-2">
                          Enable Browser Lock
                        </Label>
                      </div>

                      {/* <div className="flex items-center space-x-2">
                        <Checkbox id="canPause" checked={canPauseResume} onCheckedChange={(value) => setCanPauseResume(value as unknown as true | false)} />
                        <Label htmlFor="canPause" className="flex items-center gap-2">
                          Allow Pausing and Resuming
                        </Label>
                      </div> */}

                      <div className="flex flex-col gap-2 text-sm text-muted-foreground pt-4 border-t">
                        <span>Selected Questions: {selectedQuestionCount}</span>
                        <span>Selected Sets: {selectedSetCount}</span>
                        <span className="font-medium">Total Items: {selectedItems.length}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="mb-6">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Question Selection</CardTitle>
                      <CardDescription className="py-1">Choose individual questions or prebuilt sets</CardDescription>
                    </div>
                    <div className="flex items-center justify-between">
                      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-auto">
                        <TabsList className="grid w-full grid-cols-2">
                          <TabsTrigger value="individual">Individual Questions</TabsTrigger>
                          <TabsTrigger value="prebuilt">Prebuilt Sets</TabsTrigger>
                        </TabsList>
                      </Tabs>
                      <Button
                        onClick={addPendingToTest}
                        disabled={
                          (activeTab === "individual" && pendingQuestions.length === 0) ||
                          (activeTab === "prebuilt" && pendingSets.length === 0)
                        }
                        className="ml-4"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add to Test ({activeTab === "individual" ? pendingQuestions.length : pendingSets.length})
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                    <TabsContent value="individual" className="space-y-4">
                      <div className="flex gap-4 mb-4 flex-wrap">
                        <div className="flex-1 relative min-w-64">
                          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="Search questions..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                          />
                        </div>
                        <Select value={filterCluster} onValueChange={setFilterCluster}>
                          <SelectTrigger className="w-48">
                            <SelectValue placeholder="Filter by cluster" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Clusters</SelectItem>
                            {[...new Set(questionBank.map((q) => q.cluster))].map((cluster) => (
                              <SelectItem key={cluster} value={cluster}>
                                {cluster}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Select value={filterCategory} onValueChange={setFilterCategory}>
                          <SelectTrigger className="w-48">
                            <SelectValue placeholder="Filter by category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Categories</SelectItem>
                            {[...new Set(questionBank.map((q) => q.category))].map((category) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Select value={filterLevel} onValueChange={setFilterLevel}>
                          <SelectTrigger className="w-32">
                            <SelectValue placeholder="Filter by level" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Levels</SelectItem>
                            <SelectItem value="districts">Districts</SelectItem>
                            <SelectItem value="states">States</SelectItem>
                            <SelectItem value="icdc">ICDC</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <Checkbox checked={isAllCurrentPageSelected} onCheckedChange={handleSelectAllCurrentPage} />
                            <Label className="text-sm">Select all on page</Label>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Label className="text-sm">Questions per page:</Label>
                          <Select
                            value={itemsPerPage.toString()}
                            onValueChange={(value) => {
                              setItemsPerPage(Number(value));
                              setCurrentPage(1);
                            }}
                          >
                            <SelectTrigger className="w-20">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="5">5</SelectItem>
                              <SelectItem value="10">10</SelectItem>
                              <SelectItem value="15">15</SelectItem>
                              <SelectItem value="20">20</SelectItem>
                              <SelectItem value="25">25</SelectItem>
                              <SelectItem value="50">50</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="border rounded-lg">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-12 pl-4">Select</TableHead>
                              <TableHead className="w-24">Cluster</TableHead>
                              <TableHead className="w-32">Category</TableHead>
                              <TableHead className="min-w-96">Question</TableHead>
                              {/* <TableHead
                                className="w-20 cursor-pointer hover:bg-muted/50"
                                onClick={() => handleSort("attempted")}
                              >
                                <div className="flex items-center gap-1">Attempted {getSortIcon("attempted")}</div>
                              </TableHead>
                              <TableHead className="w-20 cursor-pointer hover:bg-muted/50 pr-4" onClick={() => handleSort("missed")}>
                                <div className="flex items-center gap-1">Missed {getSortIcon("missed")}</div>
                              </TableHead> */}
                              <TableHead className="w-20 cursor-pointer hover:bg-muted/50 pr-4" onClick={() => handleSort("occurrences")}>
                                <div className="flex items-center gap-1">Occurrences {getSortIcon("occurrences")}</div>
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {paginatedQuestions.map((question) => {
                              const isAlreadySelected = isQuestionSelected(question.id);
                              const isPending = pendingQuestions.includes(question.id);
                              return (
                                <TableRow key={question.id} className="hover:bg-muted/50">
                                  <TableCell className="pl-4">
                                    <Checkbox
                                      checked={isPending || isAlreadySelected}
                                      disabled={isAlreadySelected}
                                      onCheckedChange={() => togglePendingQuestionSelection(question.id)}
                                    />
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant="secondary" className="text-xs">
                                      {question.cluster}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant="outline" className="text-xs">
                                      {question.category}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="max-w-96">
                                    <div className="truncate" title={question.question}>
                                      {question.question.split(". ").slice(1).join(". ")}
                                    </div>
                                    <div className="text-xs text-muted-foreground mt-1">
                                      {question.source}
                                    </div>
                                  </TableCell>
                                  {/* <TableCell className="text-sm">{question.attempted}</TableCell>
                                  <TableCell className="text-sm pr-4">{question.missed}</TableCell> */}
                                  <TableCell className="text-sm pr-4">{question.occurrences}</TableCell>
                                </TableRow>
                              )
                            })}
                          </TableBody>
                        </Table>
                      </div>

                      <div className="flex justify-between items-center mt-4">
                        <div className="text-sm text-muted-foreground">
                          Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, sortedQuestions.length)} of{" "}
                          {sortedQuestions.length} questions
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </Button>
                          <span className="text-sm">
                            Page {currentPage} of {totalPages}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="prebuilt" className="space-y-4">
                      <div className="flex gap-4 mb-4">
                        <div className="flex-1 relative">
                          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="Search sets by name..."
                            value={setsSearchTerm}
                            onChange={(e) => setSetsSearchTerm(e.target.value)}
                            className="pl-10"
                          />
                        </div>
                        <Select value={filterCluster} onValueChange={setFilterCluster}>
                          <SelectTrigger className="w-48">
                            <SelectValue placeholder="Filter by cluster" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Clusters</SelectItem>
                            {
                              [...new Set(questionBank.map(q => q.cluster))].map(cluster => (
                                <SelectItem key={cluster} value={cluster}>
                                  {cluster}
                                </SelectItem>
                              ))
                            }
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {paginatedSets.map((set) => {
                          const isAlreadySelected = isSetSelected(set.id);
                          const isPending = pendingSets.includes(set.id);
                          return (
                            <div key={set.id} className="border rounded-lg p-4 hover:bg-muted/50" onClick={() => !isAlreadySelected && togglePendingSetSelection(set.id)}>
                              <div className="flex items-start gap-3">
                                <Checkbox
                                  checked={isPending || isAlreadySelected}
                                  disabled={isAlreadySelected}
                                  onCheckedChange={() => togglePendingSetSelection(set.id)}
                                  className="mt-1"
                                />
                                <div className="flex-1 space-y-2">
                                  <h3 className="font-semibold">{set.name}</h3>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <Badge variant="secondary">{set.cluster}</Badge>
                                  </div>
                                  <div
                                    className="flex items-center gap-2 text-sm text-muted-foreground"
                                  >
                                    <Users className="h-4 w-4" />
                                    <span>{set.questionIDs.length} questions</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>

                      <div className="flex justify-between items-center mt-4">
                        <div className="text-sm text-muted-foreground">
                          Showing {setsStartIndex + 1}-{Math.min(setsStartIndex + setsPerPage, filteredSets.length)} of{" "}
                          {filteredSets.length} sets
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSetsCurrentPage((prev) => Math.max(1, prev - 1))}
                            disabled={setsCurrentPage === 1}
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </Button>
                          <span className="text-sm">
                            Page {setsCurrentPage} of {setsTotalPages}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSetsCurrentPage((prev) => Math.min(setsTotalPages, prev + 1))}
                            disabled={setsCurrentPage === setsTotalPages}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Selected Items ({selectedItems.length})</CardTitle>
                      <CardDescription className="py-1">Drag to reorder test items</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => setSelectedItems([])}
                        disabled={selectedItems.length === 0}
                        className="cursor-pointer"
                      >
                        <Trash className="h-4 w-4" />
                        Clear
                      </Button>
                      <Button
                        onClick={async () => {
                          finalData.id = generateID();
                          await queryAPI("assignments", "create", { assignment: finalData });
                          document.getElementById("gradebooklink")!.click();
                        }}
                        disabled={
                          finalData.name.length === 0 ||
                          (finalData.timeLimit >= 0 && isNaN(finalData.timeLimit)) ||
                          (finalData.dueTime && (!finalData.dueDate || finalData.dueTime.length === 0 || isNaN(finalData.closeAfter!) || isNaN(finalData.latePenalty!))) ||
                          finalData.assignedUsers.length === 0 ||
                          finalData.questions.length === 0
                        }
                        className="cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        Create Test
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {selectedItems.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No questions or sets selected yet</p>
                      <p className="text-sm">Use the question selection above to add items</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
                      >
                        <SortableContext
                          items={selectedItems.map((item) => `${item.type}-${item.id}`)}
                          strategy={verticalListSortingStrategy}
                        >
                          {selectedItems.map((item) => (
                            <SortableItem
                              key={`${item.type}-${item.id}`}
                              id={`${item.type}-${item.id}`}
                              item={item}
                              onRemove={removeSelectedItem}
                              onToggleExpansion={toggleSetExpansion}
                              onRemoveQuestion={removeQuestionFromSet}
                              questionBank={questionBank}
                            />
                          ))}
                        </SortableContext>
                      </DndContext>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          ) : (
            <>
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    Roleplay Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <Label>Name<span className="text-red-500 ml-[-4px]" >*</span></Label>
                        <Input
                          id="roleplay-name"
                          placeholder="Enter roleplay name..."
                          value={roleplayName}
                          onChange={(e) => setRoleplayName(e.target.value)}
                          className="mt-1"
                        />
                      </div>

                      <div>
                        <Label className="flex items-center gap-2">
                          Assign To<span className="text-red-500 ml-[-4px]" >*</span>
                        </Label>
                        <div className="relative mt-1">
                          <Tags>
                            <TagsTrigger>
                              {roleplaySelected.map((tag) => (
                                <TagsValue key={tag} onRemove={() => roleplayHandleRemove(tag)}>
                                  {users.find((t) => t.id === tag)?.name}
                                </TagsValue>
                              ))}
                            </TagsTrigger>
                            <TagsContent>
                              <TagsInput />
                              <TagsList>
                                <TagsEmpty />
                                <TagsGroup>
                                  {users.map((user) => (
                                    <TagsItem key={user.id} onSelect={roleplayHandleSelect} value={user.id}>
                                      <div className="flex flex-col items-start">
                                        <span>{user.name}</span>
                                        <span className="text-xs text-muted-foreground">{user.email}</span>
                                      </div>
                                      {roleplaySelected.includes(user.id) && <CheckIcon className="text-muted-foreground" size={14} />}
                                    </TagsItem>
                                  ))}
                                </TagsGroup>
                              </TagsList>
                            </TagsContent>
                          </Tags>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox id="unsubmit" checked={roleplayUnsubmit} onCheckedChange={setRoleplayUnsubmit} />
                          <Label htmlFor="unsubmit" className="flex items-center gap-2">
                          Allow Students Unsubmit/Resubmit Prep
                        </Label>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Label className="flex items-center gap-2">
                          Due Date<span className="text-red-500 ml-[-4px]" >*</span>
                        </Label>
                        <div className="flex items-center justify-between space-x-4">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "mt-1 flex-1 justify-start text-left font-normal",
                                  !roleplayDate && "text-muted-foreground"
                                )}
                                disabled={roleplayIsDueDate as unknown as true | false}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {roleplayDate && !roleplayIsDueDate ? format(roleplayDate, "PPP") : <span>Select a date...</span>}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar mode="single" selected={roleplayDate} onSelect={(d) => { setRoleplayDate(d!); (d && new Date(d).toDateString() === new Date().toDateString() ? (roleplayDueDate && roleplayDueDate > new Date().toTimeString().slice(0, 5)) : true) ? setRoleplayDueDate(roleplayDueDate) : setRoleplayDueDate("23:59"); }} autoFocus disabled={(date) => date <= add(new Date(), { days: -1 })} />  {/* eslint-disable-line @typescript-eslint/no-unused-expressions */}
                            </PopoverContent>
                          </Popover>
                          <Input
                            type="time"
                            value={!roleplayIsDueDate ? roleplayDueDate : ""}
                            onChange={(e) => setRoleplayDueDate(e.target.value)}
                            className="flex-1 mt-1"
                            placeholder="HH:MM"
                            disabled={roleplayIsDueDate as unknown as true | false}
                            min={roleplayDate && new Date(roleplayDate).toDateString() === new Date().toDateString() ? new Date().toTimeString().slice(0, 5) : "00:00"}
                            onFocus={(e) => {setRoleplayPrevDueDate(e.target.value)}}
                            onBlur={(e) => (roleplayDate && new Date(roleplayDate).toDateString() === new Date().toDateString() ? (roleplayDueDate && roleplayDueDate > new Date().toTimeString().slice(0, 5)) : true) ? setRoleplayDueDate(e.target.value) : setRoleplayDueDate(roleplayPrevDueDate)}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between space-x-4">
                        <div className="w-1/2">
                          <Label className="w-full">Allow Late Submissions<span className="text-red-500 ml-[-4px]" >*</span></Label>
                          <Select value={!roleplayIsDueDate ? roleplayCloseOption : "immediately"} onValueChange={roleplayHandleCloseOptionChange} disabled={roleplayIsDueDate as unknown as true | false}>
                            <SelectTrigger className="mt-1 w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="immediately" className="cursor-pointer">Never</SelectItem>
                              <SelectItem value="days" className="cursor-pointer">Up to __ days late</SelectItem>
                              <SelectItem value="never" className="cursor-pointer">Always</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Input
                          type="number"
                          placeholder="Number of days"
                          value={!roleplayIsDueDate ? roleplayCloseDays : ""}
                          onChange={(e) => setRoleplayCloseDays(e.target.value)}
                          className="mt-4 w-1/2"
                          disabled={roleplayCloseOption !== "days" || roleplayIsDueDate as unknown as true | false}
                          min={0}
                          onFocus={(e) => {setRoleplayPrevCloseDays(e.target.value)}}
                          onBlur={(e) => {parseInt(e.target.value) >= 0 ? setRoleplayCloseDays(e.target.value) : setRoleplayCloseDays(roleplayPrevCloseDays)}} // eslint-disable-line @typescript-eslint/no-unused-expressions
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox id="due-date" checked={roleplayIsDueDate} onCheckedChange={setRoleplayIsDueDate} />
                        <Label htmlFor="due-date" className="flex items-center gap-2">
                          No Due Date
                        </Label>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="mb-6">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Roleplay Selection</CardTitle>
                      <CardDescription className="py-1">Select a roleplay to assign to students</CardDescription>
                    </div>
                    <div className="flex items-center justify-between">
                      <Button
                        onClick={() => {
                          console.log("Creating roleplay:", finalRoleplayData);
                        }}
                        disabled={
                          finalRoleplayData.title.length === 0 ||
                          ((!finalRoleplayData.dueDate || finalRoleplayData.dueTime.length === 0 || isNaN(finalRoleplayData.closeAfter!)) && !finalRoleplayData.isDueDate) ||
                          finalRoleplayData.assignedUsers.length === 0 ||
                          finalRoleplayData.selectedRoleplay === null
                        }
                        className="ml-4"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Create Roleplay
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4 mb-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search roleplays by name..."
                        value={roleplaySearchTerm}
                        onChange={(e) => setRoleplaySearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Select value={filterEvent} onValueChange={setFilterEvent}>
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="Filter by event" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Events</SelectItem>
                        {
                          [...new Set(roleplayBank.map(q => q.event))].map(event => (
                            <SelectItem key={event} value={event}>
                              {event}
                            </SelectItem>
                          ))
                        }
                      </SelectContent>
                    </Select>
                    <Select value={filterSource} onValueChange={setFilterSource}>
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="Filter by source" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Sources</SelectItem>
                        {[...new Set(roleplayBank.map((q) => q.source))].map((source) => (
                          <SelectItem key={source} value={source}>
                            {source}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {paginatedRoleplays.map((roleplay) => {
                      return (
                        <div key={roleplay.id} className={`border rounded-lg p-4 hover:bg-muted/50 ${roleplay.id === selectedRoleplayId ? 'border-primary border-2' : ''}`} onClick={() => setSelectedRoleplayId(roleplay.id === selectedRoleplayId ? null : roleplay.id)}>
                          <div className="flex items-start gap-3">
                            <RadioGroup className="mt-1">
                              <RadioGroupItem
                                value="r1"
                                checked={roleplay.id === selectedRoleplayId}
                                onClick={() => setSelectedRoleplayId(roleplay.id === selectedRoleplayId ? null : roleplay.id)}
                              />
                            </RadioGroup>
                            <div className="flex-1 space-y-2">
                              <h3 className="font-semibold">{roleplay.question}</h3>
                              <div className="flex items-center gap-2 flex-wrap">
                                <Badge variant="secondary">{roleplay.event}</Badge>
                              </div>
                              <div
                                className="flex items-center gap-2 text-sm text-muted-foreground"
                              >
                                <Users className="h-4 w-4" />
                                <span>Source: {roleplay.source}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="flex justify-between items-center mt-4">
                    <div className="text-sm text-muted-foreground">
                      Showing {roleplaysStartIndex + 1}-{Math.min(roleplaysStartIndex + roleplaysPerPage, filteredRoleplays.length)} of{" "}
                      {filteredRoleplays.length} roleplays
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setRoleplaysCurrentPage((prev) => Math.max(1, prev - 1))}
                        disabled={roleplaysCurrentPage === 1}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <span className="text-sm">
                        Page {roleplaysCurrentPage} of {roleplaysTotalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setRoleplaysCurrentPage((prev) => Math.min(roleplaysTotalPages, prev + 1))}
                        disabled={roleplaysCurrentPage === roleplaysTotalPages}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )
        }
        <Link className="hidden" id="gradebooklink" href="/gradebook" />
      </div>
    </>
  )
}
