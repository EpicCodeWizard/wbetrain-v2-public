"use client";

import { useContext, JSX, Suspense } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { ChevronRight, Handshake } from "lucide-react";

import { NavbarContext } from "@/lib/NavbarProvider";
import { useSearchParams } from "next/navigation";
import { LoginLink, LogoutLink } from "@kinde-oss/kinde-auth-nextjs/components";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import Link from "next/link";

function InnerHome(): JSX.Element {
    const { isAuthenticated, isLoading } = useKindeBrowserClient();
    const searchParams = useSearchParams();
    const { setShowNavbar } = useContext(NavbarContext);

    setShowNavbar(false);

    return (
        <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
            <div className="flex w-full max-w-sm flex-col gap-6">
                <div className="flex items-center gap-2 self-center font-medium">
                    <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
                        <Handshake className="size-4" />
                    </div>
                    WBETrain
                </div>
                <div className="flex flex-col gap-6">
                    <Card>
                        <CardHeader className="text-center">
                            <CardTitle className="text-xl">Welcome Back</CardTitle>
                            <CardDescription>{!isLoading && (isAuthenticated ? "Continue to the training system" : "Login with your Google account")}</CardDescription>
                            <CardDescription>{isLoading && "Loading..."}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-6">
                                <div className="flex flex-col gap-4">
                                    {!isLoading && (isAuthenticated ? (
                                        <>
                                            <Link href="/home">
                                                <Button variant="outline" className="w-full cursor-pointer">Continue<ChevronRight className="h-4" /></Button>
                                            </Link>
                                            <LogoutLink postLogoutRedirectURL="/home">
                                                <Button variant="default" className="w-full cursor-pointer">Log Out</Button>
                                            </LogoutLink>
                                        </>
                                    ) : (
                                        <LoginLink postLoginRedirectURL="/home">
                                            <Button variant="outline" className="w-full cursor-pointer">
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                                    <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" fill="currentColor" />
                                                </svg>
                                                Login with Google
                                            </Button>
                                        </LoginLink>
                                    ))}
                                </div>
                                {{
                                    login: <div className="text-center text-sm text-red-500 font-bold">Must log in to access this page.</div>,
                                    not_found: <div className="text-center text-sm text-red-500 font-bold">Page not found or unauthorized access.</div>
                                }[String(searchParams.get("message"))]}
                            </div>
                        </CardContent>
                    </Card>
                    <div className="text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">Must be an approved member for system access.</div>
                </div>
            </div>
        </div>
    );
}

export default function Home(): JSX.Element {
    return (
        <Suspense>
            <InnerHome />
        </Suspense>
    );
}
