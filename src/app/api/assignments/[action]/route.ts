import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { getDatabase } from "@/app/api/database";
import type { NextApiRequest } from "next";
import { notAuthenticated, notFound, success } from "@/app/api/utils";
import { Assignment, BaseAssignment, CreatedAssignment, TestAssignment, User } from "../../types";

export async function POST(request: NextApiRequest & Request) {
    const { getUser } = getKindeServerSession()!;
    const user = await getUser();
    const body = await request.json();
    const database = await getDatabase();
    const action = new URL(request.url).pathname.split("/").at(-1);

    if (user) {
        await database.createUserIfNotExists(user.id, user.given_name + " " + user.family_name, user.email!);
    } else {
        return notAuthenticated();
    }

    switch (action) {
        case "create":
            const assignment = body.assignment;
            database.userDb!.forEach(u => {
                if (assignment.assignedUsers.includes(u.id)) {
                    if (assignment.type === "test") {
                        u.assignments.push({
                            id: assignment.id,
                            name: assignment.name,
                            assignedBy: user.id,
                            submitted: false,
                            type: "test",
                            answers: Array(assignment.questions.length).fill(-1),
                            flagged: Array(assignment.questions.length).fill(false),
                            timeLog: Array(assignment.questions.length).fill(0),
                            cheatingLog: [],
                            pointsEarned: 0,
                            pointsPossible: assignment.questions.length,
                            timeLeft: assignment.timeLimit,
                            timeLimit: assignment.timeLimit,
                            submittedAt: ""
                        });
                    } else {
                        u.assignments.push({
                            id: assignment.id,
                            name: assignment.name,
                            assignedBy: user.id,
                            submitted: false,
                            type: "roleplay",
                            attachments: [],
                            pointsEarned: 0,
                            pointsPossible: assignment.questions.length,
                            submittedAt: ""
                        });
                    }
                }
            });
            assignment.questions = assignment.questions.map((val: string) => database.questionDb!.get(val));
            database.userDb!.find((u: User) => u.id === user.id)!.createdAssignments.push(assignment);
            return success();
        case "all":
            return success({ assignments: database.userDb!.find((u: User) => u.id === user.id)!.assignments.map(assignment => {
                const teacher = database.userDb!.find((u: User) => u.id === assignment.assignedBy)!;
                const actualAssignment = teacher.createdAssignments.find((a: CreatedAssignment) => a.id === assignment.id)!;
                return {
                    ...assignment,
                    assignedByName: teacher.name,
                    dueDate: actualAssignment.dueDate
                };
            })});
        case "gradebook":
            return success({ assignments: database.userDb!.find((u: User) => u.id === user.id)!.createdAssignments.map(assignment => {
                const gradebook = database.userDb!.flatMap(u => {
                    if (assignment.assignedUsers.includes(u.id)) {
                        const innerAssignment = u.assignments.find((a: Assignment) => a.id === assignment.id)! as BaseAssignment & TestAssignment;
                        return [
                            {
                                submitted: innerAssignment.submitted,
                                pointsEarned: innerAssignment.pointsEarned,
                                pointsPossible: innerAssignment.pointsPossible,
                                submittedAt: innerAssignment.submittedAt,
                                answers: innerAssignment.answers,
                                id: u.id,
                                name: u.name
                            }
                        ]
                    } else return [];
                });
                return {
                    ...assignment,
                    gradebook
                };
            })});
        case "get-resources":
            return success({ resources: database.resourceDb });
        case "get-questions":
            return success({ questions: Array.from(database.questionDb!.values()).map(question => {
                const { answer, options, ...filteredQuestion } = question;  // eslint-disable-line @typescript-eslint/no-unused-vars
                return {
                    ...filteredQuestion,
                    missed: 0,
                    attempted: 0
                };
            })});
    }

    return notFound();
}