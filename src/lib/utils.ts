import { clsx, ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import axios, { AxiosResponse } from "axios";

declare global {
    interface Window {
        isLocked: boolean;
        isTesting: boolean;
    }
}

export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
}

export async function queryAPI(base: string, action: string, payload: object = {}): Promise<any> { // eslint-disable-line @typescript-eslint/no-explicit-any
    const response: AxiosResponse<any> = await axios.post(`/api/${base}/${action}`, payload, {headers: {"Content-Type": "application/json"}}); // eslint-disable-line @typescript-eslint/no-explicit-any
    return response.data;
}

export function generateID(): string {
    return Math.random().toString(36).slice(2, 12).toUpperCase();
}