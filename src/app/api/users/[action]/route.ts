import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { getDatabase } from "@/app/api/database";
import type { NextApiRequest } from "next";
import { notAuthenticated, notFound, success } from "@/app/api/utils";

export async function POST(request: NextApiRequest & Request) {
    const { getUser } = getKindeServerSession()!;
    const user = await getUser();
    const database = await getDatabase();
    const action = new URL(request.url).pathname.split("/").at(-1);

    if (user) {
        await database.createUserIfNotExists(user.id, user.given_name + " " + user.family_name, user.email!);
    } else {
        return notAuthenticated();
    }

    switch (action) {
        case "get":
            const userData = database.userDb!.map((user) => {
                return {
                    id: user.id,
                    name: user.name,
                    email: user.email
                };
            });
            return success({ users: userData });
    }

    return notFound();
}