import { adminEmails, leadEmails, teamEmails, publicRoutes, teamRoutes, leadRoutes, adminRoutes, navbarRoutes } from "@/lib/config";
import { NextResponse, NextRequest } from "next/server";
import { withAuth } from "@kinde-oss/kinde-auth-nextjs/middleware";
import { KindeUserBase } from "@kinde-oss/kinde-auth-nextjs";

export default withAuth(async function middleware(req: NextRequest & {kindeAuth: {user: KindeUserBase, token: string}}): Promise<NextResponse> {
    const { pathname } = req.nextUrl;
    req.headers.set("pathname", pathname);
    console.log("req for " + req.kindeAuth.user.email + " to " + pathname);
    if (navbarRoutes.filter((item: { href: string; label: string; disabled?: boolean; hidden?: boolean }) => item.href === pathname)[0]?.disabled) return NextResponse.redirect(new URL("/?message=not_found", req.url), { headers: req.headers });
    if (teamRoutes.some(route => pathname.startsWith(route)) && teamEmails.includes(req.kindeAuth.user.email!)) return NextResponse.next({ headers: req.headers });
    if (leadRoutes.some(route => pathname.startsWith(route)) && leadEmails.includes(req.kindeAuth.user.email!)) return NextResponse.next({ headers: req.headers });
    if (adminRoutes.some(route => pathname.startsWith(route)) && adminEmails.includes(req.kindeAuth.user.email!)) return NextResponse.next({ headers: req.headers });
    return NextResponse.redirect(new URL("/?message=not_found", req.url), { headers: req.headers });
},
{
    isReturnToCurrentPage: true,
    publicPaths: publicRoutes
});