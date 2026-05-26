import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { getDatabase } from "@/app/api/database";
import type { NextApiRequest } from "next";
import { notAuthenticated, notFound, success } from "@/app/api/utils";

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
            return success({ announcements: database.announcementDb! });
        case "update":
            database.announcementDb!.length = 0;
            database.announcementDb!.push(...body.announcements);
            return success();
    }

    return notFound();
}