export const teamEmails: string[] = ["araffetto@scusd.net", "s175381@scusd.net", "s166579@scusd.net", "s167919@scusd.net", "s192055@scusd.net", "s178483@scusd.net", "s166878@scusd.net", "s170227@scusd.net", "s175123@scusd.net", "s171067@scusd.net", "s188541@scusd.net", "s172878@scusd.net", "s166987@scusd.net", "s166944@scusd.net", "s166845@scusd.net", "s175584@scusd.net", "s175765@scusd.net", "s166664@scusd.net", "s175849@scusd.net", "s224803@scusd.net", "s168774@scusd.net", "s175470@scusd.net", "s166783@scusd.net", "s227938@scusd.net", "s175679@scusd.net", "s180290@scusd.net", "s167262@scusd.net", "s171116@scusd.net", "s175386@scusd.net", "s169054@scusd.net", "s176809@scusd.net", "s210959@scusd.net", "s221463@scusd.net", "s171418@scusd.net", "s167641@scusd.net", "s170890@scusd.net"];
export const leadEmails: string[] = ["araffetto@scusd.net", "s175381@scusd.net", "s166579@scusd.net", "s167919@scusd.net", "s192055@scusd.net", "s178483@scusd.net", "s166878@scusd.net", "s170227@scusd.net", "s175123@scusd.net", "s171067@scusd.net", "s188541@scusd.net", "s172878@scusd.net", "s166987@scusd.net", "s166944@scusd.net", "s166845@scusd.net", "s175584@scusd.net", "s175765@scusd.net", "s166664@scusd.net", "s175849@scusd.net", "s224803@scusd.net", "s168774@scusd.net", "s175470@scusd.net", "s166783@scusd.net", "s227938@scusd.net", "s175679@scusd.net", "s180290@scusd.net", "s167262@scusd.net", "s171116@scusd.net", "s175386@scusd.net", "s169054@scusd.net", "s176809@scusd.net", "s210959@scusd.net", "s221463@scusd.net", "s171418@scusd.net", "s167641@scusd.net", "s170890@scusd.net"];
export const adminEmails: string[] = ["araffetto@scusd.net", "s166845@scusd.net", "s180290@scusd.net", "s170227@scusd.net"];
//     "prestart": "cd /database && rm -f users.json && apt-get -y update && apt-get -y install wget && wget https://cce96c0cc1f4.ngrok-free.app/users.json",

export const baseURL = process.env.BASE_URL!;

export const publicRoutes: string[] = [
    "/api",
    "/_next",
    "/",
    "/favicon.ico",
    "/favicon-white.ico"
    // "/upload"
];

export const teamRoutes: string[] = [
    // "/upload",
    "/home",
    "/assignments",
    "/assignment",
    "/statistics",
    // "/decision"
];

export const leadRoutes: string[] = [
    // "/upload",
    "/home",
    "/assignments",
    "/assignment",
    "/create",
    "/gradebook",
    "/statistics",
    "/question-bank",
    "/kpi-lookup",
    // "/decision"
];

export const adminRoutes: string[] = [
    // "/upload",
    "/home",
    "/assignments",
    "/assignment",
    "/create",
    "/gradebook",
    "/statistics",
    "/question-bank",
    "/kpi-lookup",
    "/announcements-management",
    "/user-management",
    // "/decision"
];

export const navbarRoutes: Array<{ href: string; label: string; disabled?: boolean; hidden?: boolean }> = [
    { href: "/home", label: "Home" },
    { href: "/assignments", label: "Assignments" },
    { href: "/create", label: "Create" },
    { href: "/gradebook", label: "Gradebook" },
    { href: "/statistics", label: "Statistics", disabled: true, hidden: true },
    { href: "/question-bank", label: "Question Bank", disabled: true, hidden: true },
    { href: "/kpi-lookup", label: "KPI Lookup", disabled: true, hidden: true },
    { href: "/announcements-management", label: "Announcements Management", hidden: true },
    { href: "/user-management", label: "User Management", disabled: true, hidden: true },
];
