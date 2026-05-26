"use client";

import { ReactNode, JSX } from "react";

import { KindeProvider } from "@kinde-oss/kinde-auth-nextjs";

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps): JSX.Element => {
    return <KindeProvider>{children}</KindeProvider>;
};
