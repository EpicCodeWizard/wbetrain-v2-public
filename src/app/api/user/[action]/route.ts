import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { getDatabase, attendanceList } from "@/app/api/database";
import type { NextApiRequest } from "next";
import { notAuthenticated, notFound, success } from "@/app/api/utils";
import { User } from "@/app/api/types";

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
        case "set-personal-information":
            database.userDb!.find((u: User) => u.id === user.id)!.cluster = body.cluster;
            database.userDb!.find((u: User) => u.id === user.id)!.event = body.event;
            return success();
        case "get-personal-information":
            return success({ cluster: database.userDb!.find((u: User) => u.id === user.id)!.cluster, event: database.userDb!.find((u: User) => u.id === user.id)!.event });
        case "attendance":
            const response = await database.googleSheets!.spreadsheets.values.get({ spreadsheetId: "1zjZl9XififqNUbVfQ2zfoB2rmgnbFq9c1DXX3r8k684", range: "AZ" + (attendanceList.indexOf(database.userDb!.find((u: User) => u.id === user.id)!.name)+2) });
            return success({ grade: Number(response.data.values ? response.data.values[0][0] : "-1") });
    }

    return notFound();
}