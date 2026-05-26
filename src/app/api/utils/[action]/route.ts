import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { getDatabase } from "@/app/api/database";
import type { NextApiRequest } from "next";
import { notAuthenticated, notFound, redirect } from "@/app/api/utils";

export async function GET(request: NextApiRequest & Request) {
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
        case "url":
            let destination = new URL(request.url).searchParams.get("dest")!;
            if (!destination.startsWith("http")) destination = `https://${destination}`;
            return redirect(await database.loadUrl(destination) ?? destination, true);
    }

    return notFound();
}