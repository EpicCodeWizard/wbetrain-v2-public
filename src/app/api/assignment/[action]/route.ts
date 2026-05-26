import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { getDatabase } from "@/app/api/database";
import type { NextApiRequest } from "next";
import { notAllowed, notAuthenticated, notFound, success } from "@/app/api/utils";
import { Assignment, BaseCreatedAssignment, CreatedAssignment, TestAssignment, TestCreatedAssignment, User } from "../../types";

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
        case "get":
            const getAssignment = database.userDb!.find((u: User) => u.id === user.id)!.assignments.find((a: Assignment) => a.id === body.id)!;
            const getTeacher = database.userDb!.find((u: User) => u.id === getAssignment.assignedBy)!;
            const getActualAssignment = getTeacher.createdAssignments.find((a: (CreatedAssignment)) => a.id === getAssignment.id)! as unknown as BaseCreatedAssignment & TestCreatedAssignment;
            return success({ assignment: {
                ...getAssignment,
                assignedByName: getTeacher.name,
                dueDate: getActualAssignment.dueDate,
                isLocked: getActualAssignment.isLocked,
                questions: getActualAssignment.questions,
                closeAfter: getActualAssignment.closeAfter
            }});
        case "save":
            if (database.userDb!.find((u: User) => u.id === user.id)!.assignments.find((a: Assignment) => a.id === body.id)!.submitted) {
                return notAllowed();
            }
            const saveAssignment = database.userDb!.find((u: User) => u.id === user.id)!.assignments.find((a: Assignment) => a.id === body.id)! as Assignment & TestAssignment;
            saveAssignment.answers = saveAssignment.answers.map((savedAnswer: number, index: number) => {
                const newAnswer = body.answers[index];
                if (newAnswer > -1) {
                    return newAnswer;
                }
                if (savedAnswer > -1) {
                    return savedAnswer;
                }
                return -1;
            });
            saveAssignment.timeLeft = body.timeLeft;
            saveAssignment.flagged = body.flagged;
            return success({ assignment: database.userDb!.find((u: User) => u.id === user.id)!.assignments.find((a: Assignment) => a.id === body.id)! });
        case "submit":
            if (database.userDb!.find((u: User) => u.id === user.id)!.assignments.find((a: Assignment) => a.id === body.id)!.submitted) {
                return notAllowed();
            }
            const assignment = database.userDb!.find((u: User) => u.id === user.id)!.assignments.find((a: Assignment) => a.id === body.id)! as Assignment & TestAssignment;
            assignment.submitted = true;
            const submitTeacher = database.userDb!.find((u: User) => u.id === assignment.assignedBy)!;
            const submitActualAssignment = submitTeacher.createdAssignments.find((a: (CreatedAssignment)) => a.id === assignment.id)! as unknown as BaseCreatedAssignment & TestCreatedAssignment;
            assignment.pointsEarned = assignment.answers.reduce((points: number, answer: number, index: number) => {
                if (answer === submitActualAssignment.questions[index].answer.index) {
                    return points + 1;
                }
                return points;
            }, 0);
            assignment.submittedAt = new Date().toISOString();
            return success({ assignment: database.userDb!.find((u: User) => u.id === user.id)!.assignments.find((a: Assignment) => a.id === body.id)! });
        case "grade":
            const gradeAssignment = database.userDb!.find((u: User) => u.id === user.id)!.createdAssignments.find((a: CreatedAssignment) => a.id === body.id);
            if (!gradeAssignment) return success();
            const assignedUsersGrades = gradeAssignment.assignedUsers.reduce((acc, assignedUser) => {
                const userToGrade = database.userDb!.find((u: User) => u.id === assignedUser)!;
                const assignmentToGrade = userToGrade.assignments.find((a: Assignment) => a.id === body.id)! as Assignment & TestAssignment;
                acc[userToGrade.name] = assignmentToGrade.answers;
                return acc;
            }, {} as Record<string, number[]>);
            return success({ assignment: {
                ...gradeAssignment,
                assignedUsersGrades
            }});
        case "destination":
            const currentAssignment = database.userDb!.find((u: User) => u.id === user.id)!.assignments.find((a: Assignment) => a.id === body.id);
            if (!currentAssignment) {
                if (database.userDb!.find((u: User) => u.id === user.id)!.createdAssignments.some((a: CreatedAssignment) => a.id === body.id)) return success({ slug: "/assignment/test/" + body.id + "/gradebook" });
                else return success({ slug: "/?message=not_found" });
            } else {
                if (!currentAssignment.submitted) return success({ slug: "/assignment/test/" + body.id + "/attempt" });
                else return success({ slug: "/assignment/test/" + body.id + "/review" });
            }
    }

    return notFound();
}