import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { getDatabase } from "@/app/api/database";
import type { NextApiRequest } from "next";
import { notAuthenticated, notFound, success } from "@/app/api/utils";
import { KPI } from "../../types";

export async function POST(request: NextApiRequest & Request) {
    const { getUser } = getKindeServerSession()!;
    const user = await getUser();
    const body = await request.json();
    const { kpi }: { kpi: KPI } = body;
    const database = await getDatabase();
    const action = new URL(request.url).pathname.split("/").at(-1);

    if (user) {
        await database.createUserIfNotExists(user.id, user.given_name + " " + user.family_name, user.email!);
    } else {
        return notAuthenticated();
    }

    switch (action) {
        // call login on page load
        case "login":
            const response = await database.kpiSession!.get("https://mbastatesconnection.mbaresearch.org/user/profile-view", {
                maxRedirects: 0,
                validateStatus: () => true
            });
            if (response.data.constructor === Object) {
                await database.kpiLogin();
            }
            return success();
        // search using debounce https://claude.ai/chat/8a485a29-225c-424c-b808-b824822bfe68 (remove min character limit and test with different debounce idle time)
        case "search":
            return success(await database.searchKPIs(body));
        // each kpi has dropdown that calls /urls and /objectives side by side with .then not await (MUST RENDER UNSAFE HTML as html is encoded)
        case "urls":
            return success(await database.urlKPIs(kpi));
        case "objectives":
            return success(await database.objectiveKPIs(kpi));
    }

    return notFound();
}