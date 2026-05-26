import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Question, Resource, Announcement, User, KPI } from "./types";
import { parse, walk, SyntaxKind, ITag, IText } from "html5parser";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { drive_v3, google, sheets_v4 } from "googleapis";
import { readFile, writeFile } from "node:fs/promises";
import { wrapper } from "axios-cookiejar-support";
import { GoogleAuth } from "google-auth-library";
import axios, { AxiosInstance } from "axios";
import { decodeHTML } from "speedy-entities";
import { generateID } from "@/lib/utils";
import { CookieJar } from "tough-cookie";
import { baseURL } from "@/lib/config";
import memoize from "memoizee";
import cron from "node-cron";

class Database {
    public userDb: User[] | undefined;
    public announcementDb: Announcement[] | undefined;
    public questionDb: Map<string, Question> | undefined;
    public resourceDb: Resource[] | undefined;
    public loaded: boolean;
    public spreadsheetAuth: GoogleAuth | undefined;
    public googleSheets: sheets_v4.Sheets | undefined;
    public googleDrive: drive_v3.Drive | undefined;
    public s3Client: S3Client | undefined;
    public bucketName: string | undefined;
    public kpiSession: AxiosInstance | undefined;

    constructor() {
        this.loaded = false;
        void this.init();
    }

    async init(): Promise<void> {
        const prefix = !baseURL.includes("localhost") ? "/" : "../temp/";
        this.userDb = JSON.parse(await readFile(prefix + "database/users.json", "utf8"));
        this.announcementDb = JSON.parse(await readFile(prefix + "database/announcements.json", "utf8"));;
        this.questionDb = new Map<string, Question>(JSON.parse(await readFile(prefix + "database/questions.json", "utf8")).map((question: Question) => [question.id, question]));
        this.resourceDb = JSON.parse(await readFile(prefix + "database/resources.json", "utf8"));
        this.spreadsheetAuth = new google.auth.GoogleAuth({
            keyFile: prefix + "database/wbetrain-255ce58718f8.json",
            scopes: [
                "https://www.googleapis.com/auth/spreadsheets",
                "https://www.googleapis.com/auth/drive"
            ],
        });
        this.googleSheets = google.sheets({ version: "v4", auth: this.spreadsheetAuth });
        this.googleDrive = google.drive({ version: "v3", auth: this.spreadsheetAuth });
        this.s3Client = new S3Client({
            endpoint: process.env.S3_ENDPOINT_URL!,
            region: process.env.S3_REGION!,
            credentials: {
                accessKeyId: process.env.S3_CLIENT_ID!,
                secretAccessKey: process.env.S3_CLIENT_SECRET!
            },
            forcePathStyle: true
        });
        this.bucketName = process.env.S3_BUCKET_NAME!;
        this.loaded = true;
        cron.schedule("*/5 * * * * *", async () => {
            await writeFile(prefix + "database/users.json", JSON.stringify(this.userDb, null, 2), "utf8");
            await writeFile(prefix + "database/announcements.json", JSON.stringify(this.announcementDb, null, 2), "utf8");
        });
        this.kpiSession = wrapper(axios.create({ jar: new CookieJar() }));
    }

    async uploadFileToS3(userID: string, file: File): Promise<string> {
        const fileExtension = file.name.split(".").pop() || "";
        const randomFilename = generateID();
        const filename = fileExtension ? `${randomFilename}.${fileExtension}` : randomFilename;
        const command = new PutObjectCommand({
            Bucket: this.bucketName,
            Key: `${userID}/${filename}`,
            Body: Buffer.from(await file.arrayBuffer()),
            ContentType: file.type,
        });
        await this.s3Client!.send(command);
        return filename;
    }
    async getFileFromS3(userID: string, filename: string, expiresIn: number = 3600): Promise<string> {
        const command = new GetObjectCommand({
            Bucket: this.bucketName,
            Key: `${userID}/${filename}`,
        });
        const publicURL = await getSignedUrl(this.s3Client!, command, { expiresIn });
        return publicURL;
    }

    async createUserIfNotExists(id: string, name: string, email: string): Promise<void> {
        const user = this.userDb!.find((u: User) => u.id === id);
        if (!user) {
            this.userDb!.push({
                name,
                email,
                id,
                event: "",
                cluster: "",
                assignments: [        
                    {
                        "id": "WGPGTSD52W",
                        "name": "Orientation Exam (PFL Sample 2013)",
                        "assignedBy": "kp_e0eb5e5ea4b842f2b8b91376daabe272",
                        "submitted": false,
                        "type": "test",
                        "answers": [
                            -1,
                            -1,
                            -1,
                            -1,
                            -1
                        ],
                        "flagged": [
                            false,
                            false,
                            false,
                            false,
                            false
                        ],
                        "timeLog": [
                            0,
                            0,
                            0,
                            0,
                            0
                        ],
                        "cheatingLog": [],
                        "pointsEarned": 0,
                        "pointsPossible": 5,
                        "timeLeft": 600,
                        "timeLimit": 600,
                        "submittedAt": ""
                    }
                ],
                createdAssignments: []
            });
            this.userDb!.find(u => u.id === "kp_e0eb5e5ea4b842f2b8b91376daabe272")!.createdAssignments.find(a => a.id === "WGPGTSD52W")!.assignedUsers.push(id);
        }
    }

    private async checkStatus(url: string): Promise<string | null> {
        try {
            const response = await axios.get(url, {
                maxRedirects: 5,
                validateStatus: () => true
            });
            if (response.status === 200) {
                return response.request.res.responseUrl;
            } else {
                return null;
            }
        } catch {
            return null;
        }
    }
    async loadUrl(url: string): Promise<string | null> {
        let newUrl = await this.checkStatus(url);
        if (newUrl) {
            return newUrl;
        } else {
            const apiResponse = await axios.get("https://web.archive.org/cdx/search/?" + new URLSearchParams({url, output: "json"}).toString(), {
                maxRedirects: 5,
                validateStatus: () => true
            });
            const waybackURLs = apiResponse.data.slice(1).map((list: string[]) => "https://web.archive.org/web/" + list[1] + "if_/" + list[2]);
            let currentIndex = 0;
            while (!newUrl) {
                if (currentIndex === waybackURLs.length) {
                    return url;
                }
                newUrl = await this.checkStatus(waybackURLs[currentIndex]);
                currentIndex++;
            }
            return newUrl;
        }
    }

    private decodeAndFormat(data: string[]): string[] {
        return decodeHTML(data.join("BREAKHERE")).replace(/[\s\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\u3164\uFE00-\uFE0F\uFEFF\uFFA0\uFFF9-\uFFFC]+/gu, " ").split("BREAKHERE").flatMap((val) => val.trim().length > 0 ? [val.trim().endsWith(".") ? val.trim() : val.trim() + "."] : []);
    }
    private async innerSearchKPIs({ id = "", name = "", page = 1, sort = "", ascending = true }: { id?: string, name?: string, page?: number, sort?: string, ascending?: boolean }): Promise<{ results: KPI[], total: number }> {
        let response = await this.kpiSession!.get("https://builder.mbaresearch.org/index.php/indicator/admin", {
            params: {
                "Indicator[indicator]": id,
                "Indicator[competency]": name,
                "Indicator[planninglevel]": "",
                "Indicator[concept_skill]": "",
                "Indicator[lap]": "",
                "Indicator_page": page.toString(),
                "Indicator_sort": sort.length > 0 ? sort + (ascending ? "" : ".desc") : "",
                "ajax": "indicator-grid"
            }
        });
        if (response.request.res.responseUrl.endsWith("/login")) {
            await this.kpiLogin();
            response = await this.kpiSession!.get("https://builder.mbaresearch.org/index.php/indicator/admin", {
                params: {
                    "Indicator[indicator]": id,
                    "Indicator[competency]": name,
                    "Indicator[planninglevel]": "",
                    "Indicator[concept_skill]": "",
                    "Indicator[lap]": "",
                    "Indicator_page": page.toString(),
                    "Indicator_sort": sort.length > 0 ? sort + (ascending ? "" : ".desc") : "",
                    "ajax": "indicator-grid"
                }
            });
        }
        const parsedUrl = new URL(response.request.res.responseUrl);
        const ast = parse(response.data);
        let flag = false;
        let total;
        const indicator_list: ITag = walk(ast, {
            enter: (node) => {
                if (node.type === SyntaxKind.Tag) {
                    if (node.attributes.find((attr) => attr.name?.value === "class")?.value!.value === "summary") total = parseInt((node.body![0] as IText).value.split(" ").at(-2)!);
                    else if (flag && node.name === "tbody") return node;
                    else if (node.attributes.some((attr) => attr.value?.value === "indicator-grid")) flag = true;
                }
            },
        });
        const fin: KPI[] = [];
        indicator_list.body!.some((node) => {
            if (node.type === SyntaxKind.Tag) {
                const temp: KPI = {
                    id: "",
                    name: "",
                    url: ""
                };
                if ("body" in node.body![0] && ((node.body![0] as ITag).body![0] as ITag).attributes.find((attr) => attr.name?.value === "class")?.value!.value === "empty") return true;
                temp["id"] = ((node.body![1] as ITag).body![0] as IText).value.trim();
                temp["name"] = ((node.body![2] as ITag).body![0] as IText).value.trim();
                temp["url"] = `${parsedUrl.protocol}//${parsedUrl.host}${((node.body![6] as ITag).body![0] as ITag).attributes.find(attr => attr.name.value === "href")?.value!.value}`;
                fin.push(temp);
            }
        });
        return { results: fin, total: total ?? 0 };
    }
    public searchKPIs = memoize(this.innerSearchKPIs.bind(this), { promise: true, primitive: true, normalizer: (args) => args[0].id!+args[0].name!+args[0].page!+args[0].sort!+args[0].ascending! });
    private async innerUrlKPIs(kpi: KPI): Promise<{ urls: { title: string, url: string }[] }> {
        let kpi_urls = await this.kpiSession!.post("https://builder.mbaresearch.org/index.php/indicator/ajaxRender", {
            "indicator": kpi.url.split("/").at(-1),
            "section": "websites"
        }, {
            headers: {
                "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
            }
        });
        if (kpi_urls.request.res.responseUrl.endsWith("/login")) {
            await this.kpiLogin();
            kpi_urls = await this.kpiSession!.post("https://builder.mbaresearch.org/index.php/indicator/ajaxRender", {
                "indicator": kpi.url.split("/").at(-1),
                "section": "websites"
            }, {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
                }
            });
        }
        const ast = parse(kpi_urls.data);
        const urls: { title: string, url: string }[] = [];
        walk(ast, {
            enter: (node) => {
                if (node.type === SyntaxKind.Tag && node.name === "div") {
                    if (node.attributes.find(attr => attr.name?.value === "class")?.value!.value === "row-fluid") {
                        const temp: { title: string, url: string } = {
                            title: "",
                            url: ""
                        };
                        temp["title"] = ((node.body![0] as ITag).body![1] as IText).value.trim();
                        temp["url"] = ((node.body![0] as ITag).body!.at(-1)! as ITag).attributes.find(attr => attr.name?.value === "href")!.value!.value.trim()!;
                        urls.push(temp);
                    }
                }
            },
        });
        return { urls };
    }
    public urlKPIs = memoize(this.innerUrlKPIs.bind(this), { promise: true, primitive: true, normalizer: (args) => args[0].id+args[0].name+args[0].url });
    private async innerObjectiveKPIs(kpi: KPI): Promise<{ objectives: string[] }> {
        let kpiResponse = await this.kpiSession!.get(kpi.url);
        if (kpiResponse.request.res.responseUrl.endsWith("/login")) {
            await this.kpiLogin();
            kpiResponse = await this.kpiSession!.get(kpi.url);
        }
        const ast = parse(kpiResponse.data);
        const objectives: string[] = [];
        let flag = false;
        walk(ast, {
            enter: (node) => {
                if (node.type === SyntaxKind.Tag) {
                    if (!flag && node.name === "strong") {
                        const nodeText = node.body!.map(b => (b as IText).value).join("").trim();
                        if (nodeText.startsWith("Objectives")) {
                            flag = true;
                            return;
                        }
                    }
                    if (flag && node.name === "p") {
                        const possibleObjs = node.body!.map(b => (b as IText).value ? (b as IText).value.trim() : "").join("\n").trim();
                        possibleObjs.split("\n").forEach(obj => {
                            let temp = obj.trim();
                            if (temp.length > 0) {
                                if ([" ", "."].includes(temp[1])) {
                                    temp = temp.split(temp[1]).slice(1).join(temp[1]).trim();
                                }
                                temp = temp.charAt(0).toUpperCase() + temp.slice(1);
                                objectives.push(temp);
                            }
                        });
                    }
                    if (flag && node.name === "strong") {
                        const nodeText = node.body!.map(b => (b as IText).value).join("").trim();
                        if (nodeText.startsWith("Activity")) {
                            return true;
                        }
                    }
                }
            }
        });
        return { objectives: this.decodeAndFormat(objectives) };
    }
    public objectiveKPIs = memoize(this.innerObjectiveKPIs.bind(this), { promise: true, primitive: true, normalizer: (args) => args[0].id+args[0].name+args[0].url });
    async kpiLogin() {
        const loginResponse = await this.kpiSession!.get("https://mbastatesconnection.mbaresearch.org/login");
        const token = loginResponse.data.split("<input type=\"hidden\" name=\"_token\" value=\"")[1].split("\"")[0];
        await this.kpiSession!.post("https://mbastatesconnection.mbaresearch.org/login-password", {
            _token: token,
            email: process.env.MBA_RESEARCH_EMAIL!,
            password: process.env.MBA_RESEARCH_PASSWORD!
        }, {
            headers: {
                "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
            }
        });
        await this.kpiSession!.get("https://mbastatesconnection.mbaresearch.org/member/builder");
    }
}

export const attendanceList = [
    "Shreya Patil",
    "Vedant Garg",
    "Sahana Sathyagiri",
    "Anupriya Kumar",
    "Aanya Hariharan",
    "Lani Narin",
    "Shaanvi Mahesh",
    "Sameen Sameen",
    "Navid Matinpour",
    "Shlok Mehta",
    "Sindhuja Nednoor",
    "Michelle Wu",
    "Stephanie Nguyen",
    "Allison Breslin",
    "Marcus Lin",
    "Diya Bharadwaj",
    "Abhigna Muvva",
    "Drew Madriaga",
    "Elise Bignell",
    "Alisha Kale",
    "Aamaynah Ansari",
    "Zakai Adatya",
    "Jasmine Ticoulet",
    "Yaara Ben Ezra",
    "Saanvi Sharma",
    "Avi Bedi",
    "Srikha Gopisetti",
    "Sahil Agarwal",
    "Gaurav Narasimhan",
    "Raksha Srivastava",
    "Eitan Litvin",
    "Charan Meesala",
    "Elizabeth Yang",
    "Ethan Wu",
    "Akash Somanchi",
    "Naren Nair",
    "Sarvesh Madullapalli",
    "Madhu Sathishkumar",
    "Wilson Chen",
    "Patrick Bajko",
    "Noah Weathersby",
    "Olena Datta",
    "Mihir Vinnakota",
    "Tanya Sharma",
    "Aayush Aluru",
    "Karthik Rengarajan",
    "Kosei Tsukamoto",
    "Sayan Patra",
    "Aaron Lee",
    "Keshav Rajagopal",
    "Liam Dao",
    "Yasmin Kaur",
    "Deepthi Pradeep",
    "Mrinaal Sharma",
    "Rorey Shen",
    "Andrew Wang",
    "Anthony Raffetto",
    "Navya Polineni",
    "Ishveen Kohli",
    "Lily Mao",
    "Surya Raja",
    "Dan Shalev",
    "Akash Bhat",
    "Ashmitha Kumaran",
    "Samith Gowda",
    "Jerry Shi",
    "Katheryn Wang",
    "Aaryan Golla",
    "Riku Llewellyn",
    "Bhargav Veeraghanta",
    "Zephyr Cullen"
];

const database = new Database();
export async function getDatabase(): Promise<Database> {
    if (!database.loaded) {
        await database.init();
    }
    return database;
}
