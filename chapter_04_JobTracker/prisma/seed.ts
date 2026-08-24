import { ApplicationStage, ContactType, SkillCategory } from "@prisma/client";
import { prisma } from "../src/lib/prisma";

const now = new Date();
const daysAgo = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

// Skill levels roughly track the blueprint's readiness breakdown (0-100 → level 1-5)
const SKILLS: Array<{ category: SkillCategory; name: string; level: number; years: number }> = [
  // Testing
  { category: SkillCategory.Testing, name: "Functional Testing", level: 5, years: 6 },
  { category: SkillCategory.Testing, name: "Regression Testing", level: 5, years: 6 },
  { category: SkillCategory.Testing, name: "Integration Testing", level: 4, years: 4 },
  { category: SkillCategory.Testing, name: "System Testing", level: 4, years: 5 },
  { category: SkillCategory.Testing, name: "UAT", level: 4, years: 4 },
  { category: SkillCategory.Testing, name: "Exploratory Testing", level: 5, years: 6 },
  // Automation
  { category: SkillCategory.Automation, name: "Selenium", level: 4, years: 4 },
  { category: SkillCategory.Automation, name: "Playwright", level: 2, years: 1 },
  { category: SkillCategory.Automation, name: "Cypress", level: 2, years: 1 },
  { category: SkillCategory.Automation, name: "Appium", level: 1, years: 0.5 },
  // API
  { category: SkillCategory.API, name: "Postman", level: 4, years: 4 },
  { category: SkillCategory.API, name: "REST Assured", level: 4, years: 3 },
  { category: SkillCategory.API, name: "SOAP", level: 3, years: 3 },
  // Programming
  { category: SkillCategory.Programming, name: "Java", level: 3, years: 3 },
  { category: SkillCategory.Programming, name: "Python", level: 3, years: 2 },
  { category: SkillCategory.Programming, name: "JavaScript", level: 3, years: 3 },
  { category: SkillCategory.Programming, name: "TypeScript", level: 2, years: 1 },
  // Database
  { category: SkillCategory.Database, name: "SQL", level: 4, years: 5 },
  { category: SkillCategory.Database, name: "PostgreSQL", level: 3, years: 2 },
  { category: SkillCategory.Database, name: "MySQL", level: 3, years: 3 },
  // Performance
  { category: SkillCategory.Performance, name: "JMeter", level: 2, years: 1 },
  { category: SkillCategory.Performance, name: "k6", level: 1, years: 0.5 },
  // DevOps
  { category: SkillCategory.DevOps, name: "Jenkins", level: 3, years: 2 },
  { category: SkillCategory.DevOps, name: "GitHub Actions", level: 3, years: 2 },
  { category: SkillCategory.DevOps, name: "Docker", level: 2, years: 1 },
  // Cloud
  { category: SkillCategory.Cloud, name: "AWS", level: 1, years: 0.5 },
  { category: SkillCategory.Cloud, name: "Azure", level: 1, years: 0.5 },
];

type AppSeed = {
  company: string;
  role: string;
  location: string;
  salary: string;
  stage: ApplicationStage;
  matchScore: number;
  appliedDaysAgo: number;
  jobDescription: string;
  contacts?: Array<{ name: string; type: ContactType; email?: string }>;
  timeline: Array<{ date: Date; title: string; description?: string }>;
  notes?: string[];
};

const JDS: Record<string, string> = {
  google:
    "Google is looking for a QA Automation Engineer to build and maintain test infrastructure for Search. Responsibilities include designing automated test suites with Selenium and Playwright, contributing to CI/CD pipelines with Jenkins, and collaborating with developers on API testing using REST Assured. Requirements: 5+ years of QA experience, strong Java or Python, experience with SQL, familiarity with Docker. Preferred: cloud testing on GCP, performance testing with JMeter.",
  microsoft:
    "Microsoft is hiring an SDET to own quality for Azure DevOps services. You will write automated tests in C#/TypeScript, use Playwright for end-to-end testing, validate REST APIs, and work with Kubernetes and Docker for test environments. Requires strong programming fundamentals, SQL, and CI/CD experience with GitHub Actions or Azure Pipelines. Preferred: Azure cloud experience, performance testing with k6.",
  amazon:
    "Amazon seeks a QA Engineer for the AWS Console team. Responsibilities: functional and regression testing of web applications, building automation with Selenium WebDriver (Java), API testing with Postman, and writing SQL queries for backend validation. Experience with CloudWatch, AWS services, and Docker is a plus. 4+ years QA experience required.",
  atlassian:
    "Atlassian is looking for a Senior QA Engineer to lead testing for Jira. You will design test strategies, mentor junior QA engineers, build automation with Playwright and TypeScript, integrate tests into GitHub Actions, and work closely with product managers. Strong API testing with Postman and REST Assured, SQL, and familiarity with Docker required. Experience with k6 and cloud platforms (AWS) preferred.",
  stripe:
    "Stripe is hiring a Software Engineer in Test for payments infrastructure. You will build robust test frameworks in TypeScript, test payment APIs, write complex SQL for data validation, and drive performance testing with k6. Requires deep programming skills, API testing expertise, and CI/CD experience. Cloud experience (AWS/GCP) preferred.",
  netflix:
    "Netflix is looking for a QA Engineer to ensure streaming quality. Responsibilities: build automation suites with Cypress, API testing, performance testing of video pipelines, and collaboration with cross-functional teams. Experience with JavaScript, SQL, and cloud environments (AWS) required. Appium for mobile testing a plus.",
  uber:
    "Uber is hiring a QA Automation Engineer for the rider app. You will build mobile automation with Appium, web automation with Selenium, validate microservice APIs, and use SQL for data verification. Requires 3+ years experience, Java or Python, and CI/CD with Jenkins. Docker and cloud (AWS) preferred.",
  linkedin:
    "LinkedIn seeks a Quality Engineer for the feed team. Responsibilities include test planning, functional and regression testing, automation with Selenium and Cypress, API testing, and SQL data analysis. Experience with Jenkins, Docker, and performance testing with JMeter preferred. 4+ years QA experience.",
  airbnb:
    "Airbnb is hiring an SDET to own quality for the guest experience. You will write end-to-end tests with Playwright, test REST APIs, and build CI pipelines with GitHub Actions. Strong JavaScript/TypeScript, SQL, and Docker required. Cloud (AWS) and performance testing (k6) preferred.",
  shopify:
    "Shopify is looking for a Senior QA Engineer to improve quality across the storefront. Responsibilities: build automation with Cypress and Playwright, API testing with GraphQL/REST, performance testing with k6, and contributing to Docker-based test infrastructure. Strong programming skills, SQL, and GitHub Actions experience required.",
  twilio:
    "Twilio is hiring a QA Engineer for the communications platform. You will test REST APIs extensively, build automation in Python, write SQL for data validation, and work with CI/CD pipelines. Experience with Docker and cloud platforms (AWS) preferred. 3+ years QA experience.",
  adobe:
    "Adobe is looking for a QA Engineer for Creative Cloud. Responsibilities: functional testing of web apps, automation with Selenium and JavaScript, API testing, and SQL. Experience with Jenkins, Docker, and performance testing preferred. 3-5 years experience.",
};

const APPS: AppSeed[] = [
  {
    company: "Google",
    role: "QA Automation Engineer",
    location: "Bangalore",
    salary: "₹28-36 LPA",
    stage: ApplicationStage.INTERVIEW,
    matchScore: 92,
    appliedDaysAgo: 13,
    jobDescription: JDS.google,
    contacts: [{ name: "Rahul Mehta", type: ContactType.RECRUITER, email: "rahul.m@google.com" }],
    timeline: [
      { date: daysAgo(13), title: "Applied" },
      { date: daysAgo(9), title: "Recruiter contacted", description: "Phone screen scheduled" },
      { date: daysAgo(5), title: "Technical interview", description: "Automation + API round" },
      { date: daysAgo(1), title: "Follow-up sent", description: "Thanked interviewer, asked for next steps" },
    ],
    notes: ["Liked the interviewer - focus on test strategy for distributed systems."],
  },
  {
    company: "Microsoft",
    role: "SDET — Azure DevOps",
    location: "Hyderabad",
    salary: "₹30-40 LPA",
    stage: ApplicationStage.INTERVIEW,
    matchScore: 85,
    appliedDaysAgo: 7,
    jobDescription: JDS.microsoft,
    contacts: [{ name: "Priya Sharma", type: ContactType.HIRING_MANAGER, email: "priya.s@microsoft.com" }],
    timeline: [
      { date: daysAgo(7), title: "Applied" },
      { date: daysAgo(3), title: "Recruiter contacted", description: "Intro call done, system design round next" },
    ],
    notes: ["Interview tomorrow — review Kubernetes basics and k6."],
  },
  {
    company: "Amazon",
    role: "QA Engineer — AWS Console",
    location: "Chennai",
    salary: "₹22-30 LPA",
    stage: ApplicationStage.SCREENING,
    matchScore: 88,
    appliedDaysAgo: 16,
    jobDescription: JDS.amazon,
    contacts: [],
    timeline: [
      { date: daysAgo(16), title: "Applied" },
      { date: daysAgo(10), title: "Application under review" },
    ],
    notes: ["Amazon loop has 5 rounds — start preparing behavioral stories (STAR)."],
  },
  {
    company: "Atlassian",
    role: "Senior QA Engineer — Jira",
    location: "Bangalore",
    salary: "₹32-42 LPA",
    stage: ApplicationStage.APPLIED,
    matchScore: 90,
    appliedDaysAgo: 4,
    jobDescription: JDS.atlassian,
    contacts: [],
    timeline: [{ date: daysAgo(4), title: "Applied" }],
    notes: [],
  },
  {
    company: "Stripe",
    role: "Software Engineer in Test",
    location: "Remote",
    salary: "$120-150K",
    stage: ApplicationStage.WISHLIST,
    matchScore: 78,
    appliedDaysAgo: 0,
    jobDescription: JDS.stripe,
    contacts: [],
    timeline: [],
    notes: ["Need to strengthen TypeScript before applying."],
  },
  {
    company: "Netflix",
    role: "QA Engineer — Streaming",
    location: "Remote (US)",
    salary: "$130-160K",
    stage: ApplicationStage.WISHLIST,
    matchScore: 71,
    appliedDaysAgo: 0,
    jobDescription: JDS.netflix,
    contacts: [],
    timeline: [],
    notes: [],
  },
  {
    company: "Uber",
    role: "QA Automation Engineer",
    location: "Gurugram",
    salary: "₹24-32 LPA",
    stage: ApplicationStage.REJECTED,
    matchScore: 81,
    appliedDaysAgo: 30,
    jobDescription: JDS.uber,
    contacts: [],
    timeline: [
      { date: daysAgo(30), title: "Applied" },
      { date: daysAgo(24), title: "Recruiter screen" },
      { date: daysAgo(20), title: "Technical interview", description: "Automation round" },
      { date: daysAgo(12), title: "Rejected", description: "No feedback provided" },
    ],
    notes: ["Appium round went poorly — practice mobile automation."],
  },
  {
    company: "LinkedIn",
    role: "Quality Engineer — Feed",
    location: "Bangalore",
    salary: "₹26-34 LPA",
    stage: ApplicationStage.OFFER,
    matchScore: 87,
    appliedDaysAgo: 25,
    jobDescription: JDS.linkedin,
    contacts: [{ name: "Sneha Iyer", type: ContactType.RECRUITER, email: "sneha.i@linkedin.com" }],
    timeline: [
      { date: daysAgo(25), title: "Applied" },
      { date: daysAgo(19), title: "Recruiter contacted" },
      { date: daysAgo(14), title: "Technical interview", description: "API + automation" },
      { date: daysAgo(8), title: "System design round" },
      { date: daysAgo(2), title: "Offer received", description: "₹27 LPA base + bonus" },
    ],
    notes: ["Offer received! Need to negotiate — target ₹30 LPA."],
  },
  {
    company: "Airbnb",
    role: "SDET — Guest Experience",
    location: "Remote",
    salary: "$110-140K",
    stage: ApplicationStage.WITHDRAWN,
    matchScore: 83,
    appliedDaysAgo: 40,
    jobDescription: JDS.airbnb,
    contacts: [],
    timeline: [
      { date: daysAgo(40), title: "Applied" },
      { date: daysAgo(21), title: "Withdrawn", description: "Too slow — accepted another process" },
    ],
    notes: [],
  },
  {
    company: "Shopify",
    role: "Senior QA Engineer — Storefront",
    location: "Remote",
    salary: "CAD 130-160K",
    stage: ApplicationStage.APPLIED,
    matchScore: 80,
    appliedDaysAgo: 2,
    jobDescription: JDS.shopify,
    contacts: [],
    timeline: [{ date: daysAgo(2), title: "Applied" }],
    notes: [],
  },
  {
    company: "Twilio",
    role: "QA Engineer — Communications",
    location: "Bangalore",
    salary: "₹20-28 LPA",
    stage: ApplicationStage.APPLIED,
    matchScore: 84,
    appliedDaysAgo: 6,
    jobDescription: JDS.twilio,
    contacts: [],
    timeline: [{ date: daysAgo(6), title: "Applied" }],
    notes: [],
  },
  {
    company: "Adobe",
    role: "QA Engineer — Creative Cloud",
    location: "Noida",
    salary: "₹22-30 LPA",
    stage: ApplicationStage.SCREENING,
    matchScore: 82,
    appliedDaysAgo: 11,
    jobDescription: JDS.adobe,
    contacts: [],
    timeline: [
      { date: daysAgo(11), title: "Applied" },
      { date: daysAgo(6), title: "Recruiter screen", description: "Resume review + intro" },
    ],
    notes: ["Recruiter mentioned heavy focus on manual-to-automation transition story."],
  },
];

const SAVED_JOBS = [
  { company: "Datadog", role: "Senior SDET", url: "https://careers.datadoghq.com/sdet", jd: JDS.amazon },
  { company: "Grab", role: "QA Automation Engineer", url: "https://grab.careers", jd: JDS.uber },
  { company: "Zomato", role: "SDET II", url: "https://www.zomato.com/careers", jd: JDS.twilio },
  { company: "Swiggy", role: "Senior QA Engineer", url: "https://careers.swiggy.com", jd: JDS.adobe },
];

async function main() {
  console.log("Seeding QA CareerOS...");

  await prisma.user.deleteMany();
  await prisma.company.deleteMany();

  const user = await prisma.user.create({
    data: {
      name: "Dipsika",
      email: "dipsika@qa.careeros",
      title: "Senior QA Engineer",
      location: "Bangalore, India",
      bio: "Manual-to-automation QA engineer targeting senior SDET roles.",
      skills: { create: SKILLS },
    },
  });

  for (const app of APPS) {
    const company = await prisma.company.upsert({
      where: { name: app.company },
      update: { location: app.location },
      create: { name: app.company, location: app.location },
    });

    await prisma.application.create({
      data: {
        role: app.role,
        location: app.location,
        salary: app.salary,
        stage: app.stage,
        matchScore: app.matchScore,
        appliedAt: app.appliedDaysAgo > 0 ? daysAgo(app.appliedDaysAgo) : null,
        jobDescription: app.jobDescription,
        userId: user.id,
        companyId: company.id,
        contacts: { create: app.contacts ?? [] },
        timeline: { create: app.timeline },
        notes: { create: (app.notes ?? []).map((content) => ({ content })) },
      },
    });
  }

  for (const job of SAVED_JOBS) {
    await prisma.savedJob.create({
      data: { ...job, userId: user.id, matchScore: 76 + Math.floor(Math.random() * 15) },
    });
  }

  console.log(`Seeded user ${user.name} with ${SKILLS.length} skills, ${APPS.length} applications, ${SAVED_JOBS.length} saved jobs.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
