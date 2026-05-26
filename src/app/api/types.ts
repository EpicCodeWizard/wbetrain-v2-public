export type BaseResource = {
    id: string;
    name: string;
    type: "test" | "roleplay";
};

export type TestResource = {
    cluster: string;
    questionIDs: string[];
};

export type RoleplayResource = {
    event: string;
    source: string;
    aiGenerated: boolean;
    roleplay: string;
    attachments: string[];
};

export type Resource = 
    | (BaseResource & { type: "test" } & TestResource)
    | (BaseResource & { type: "roleplay" } & RoleplayResource);



export type BaseCreatedAssignment = {
    id: string;
    name: string;
    dueDate: string | null;
    dueTime: string | null;
    closeAfter: number | null;
    isOpen: boolean;
    assignedUsers: string[];
    type: "test" | "roleplay" | "attendance";
};

export type TestCreatedAssignment = {
    timeLimit: number;
    latePenalty: number | null;
    isLocked: boolean;
    canPause: boolean;
    questions: Question[];
};

export type RoleplayCreatedAssignment = {
    selectedRoleplay: string;
    canUnsubmit: boolean;
};

export type CreatedAssignment = 
    | (BaseCreatedAssignment & { type: "test" } & TestCreatedAssignment)
    | (BaseCreatedAssignment & { type: "roleplay" } & RoleplayCreatedAssignment);



export type BaseAssignment = {
    id: string;
    name: string;
    assignedBy: string;
    submitted: boolean;
    pointsEarned: number;
    pointsPossible: number;
    submittedAt: string;
    type: "test" | "roleplay";
};

export type TestAssignment = {
    answers: number[];
    flagged: boolean[];
    timeLog: number[];
    cheatingLog: string[];
    timeLeft: number;
    timeLimit: number;
};

export type RoleplayAssignment = {
    attachments: string[];
};

export type Assignment = 
    | (BaseAssignment & { type: "test" } & TestAssignment)
    | (BaseAssignment & { type: "roleplay" } & RoleplayAssignment);



export type Question = {
    id: string;
    cluster: string;
    category: string;
    source: string;
    question: string;
    options: string[];
    occurrences: number;
    answer: {
        index: number;
        explanation: string;
        source: string;
    };
};



export type Announcement = {
    id: string;
    title: string;
    message: string;
    status: "active" | "inactive";
    updatedAt: string;
    type: "info" | "warning" | "success" | "destructive";
};



export type User = {
    name: string;
    email: string;
    id: string;
    event: string;
    cluster: string;
    assignments: Assignment[];
    createdAssignments: CreatedAssignment[];
};



export type KPI = {
    id: string;
    name: string;
    url: string;
};