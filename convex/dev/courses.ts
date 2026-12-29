// Draft copy from docs/18-courses.md, for development only. Florence confirms or replaces it before launch.

export const seedFields = [
  {
    name: "Sales and customers",
    slug: "sales-and-customers",
  },
  {
    name: "Running the work",
    slug: "running-the-work",
  },
  {
    name: "Working with AI",
    slug: "working-with-ai",
  },
] as const;

export const seedCourses = [
  {
    title: "Lead Generation",
    slug: "lead-generation",
    field: "sales-and-customers",
    portrait: "lead",
    homeHeadline: "Be the one who brings in the clients.",
    homeLine: "Find people who need what you sell, and start conversations that lead somewhere.",
    promise: "Fill your week with people worth calling",
    summary:
      "Know who to look for, where they are and what to say, so the next client is not left to luck.",
    finishWith: "A list of real prospects and the messages to reach them",
    goodFor: ["Sales staff", "freelancers", "business owners", "marketers"],
    goesWith: ["crm-management", "customer-relationship", "prompt-engineering"],
    skills: [
      "Describe exactly who you want to sell to",
      "Build a list of real people, not random numbers",
      "Write a first message that gets a reply",
      "Tell a serious buyer from a time-waster",
    ],
    outcomes: [
      "Describe your best customer in three lines",
      "Build a list of people who fit, with the right contact",
      "Write a first message that earns a reply",
      "Follow up without becoming a nuisance",
      "Tell which leads deserve your time today",
    ],
    workSummary:
      "Your final project is a working prospect list for a real business, with a message and follow-up plan for each kind of buyer. You can start using it the same week.",
    modules: [
      {
        title: "Who to look for",
        benefit: "Stop selling to everyone",
        summary:
          "Look at who already buys and why, and turn it into a clear picture of who to find next.",
      },
      {
        title: "Where they are",
        benefit: "Find them without buying a list",
        summary: "Search the places your buyers already gather, and record what you find properly.",
      },
      {
        title: "First message",
        benefit: "Get a reply from a stranger",
        summary: "Open with their problem, keep it short, and ask for one small thing.",
      },
      {
        title: "Following up",
        benefit: "Stay in touch without begging",
        summary: "Plan the second, third and fourth contact so each one gives them something.",
      },
      {
        title: "Sorting",
        benefit: "Spend your time on the right people",
        summary:
          "Ask the few questions that show who is ready, who is not yet, and who never will be.",
      },
      {
        title: "Final project",
        benefit: "Build a list you can sell from",
        summary:
          "Choose a business, find its prospects and write the messages. This is the work you take with you.",
      },
    ],
    forYouIf: [
      "You sell something and wait for people to find you",
      "You want to offer lead generation as a service",
      "You are in sales and your list has run dry",
    ],
    notFor: [
      "You want to run paid adverts. This course is about finding and contacting people directly",
      "You are looking for contact lists to buy",
      "You already lead an outbound sales team",
    ],
    closingLine: "Your next client is out there. Go and find them.",
  },
  {
    title: "Executive Assistance",
    slug: "executive-assistance",
    field: "running-the-work",
    portrait: "ea",
    homeHeadline: "Be the one who keeps it all running.",
    homeLine: "Run a busy person’s calendar, inbox and travel so well that they stop worrying.",
    promise: "Be the person a busy boss cannot do without",
    summary: "Learn to see the problem coming, sort it quietly and hand over a day that works.",
    finishWith: "An assistant’s handbook for a real executive’s week",
    goodFor: ["Office assistants", "secretaries", "virtual assistants", "people returning to work"],
    goesWith: ["project-management", "prompt-engineering", "customer-relationship"],
    skills: [
      "Run a crowded calendar without clashes",
      "Clear an inbox that is not your own",
      "Prepare a meeting so it ends with decisions",
      "Handle private matters and difficult people calmly",
    ],
    outcomes: [
      "Plan a week that protects the important work",
      "Sort an inbox into act, answer and ignore",
      "Prepare a one-page brief before any meeting",
      "Book a trip that survives a delay",
      "Say no on someone’s behalf, politely",
    ],
    workSummary:
      "Your final project is a full handbook for one executive: calendar rules, inbox system, meeting brief and travel plan. Show it in an interview to prove how you work.",
    modules: [
      {
        title: "The role",
        benefit: "Know what they really need from you",
        summary:
          "Learn how a busy person works, and agree what you decide, what you ask and what you leave.",
      },
      {
        title: "Calendar",
        benefit: "End the double bookings",
        summary:
          "Set rules for the week, protect focus time and move meetings without upsetting anyone.",
      },
      {
        title: "Inbox and messages",
        benefit: "Answer for someone else, in their voice",
        summary: "Sort, draft and chase, and know which message cannot wait.",
      },
      {
        title: "Meetings and travel",
        benefit: "Get them there, ready",
        summary: "Write the brief, book the trip and have a plan for when it goes wrong.",
      },
      {
        title: "Trust",
        benefit: "Be told things in confidence",
        summary: "Handle private information, awkward callers and last-minute changes with care.",
      },
      {
        title: "Final project",
        benefit: "Run a full week",
        summary: "Take one executive’s real-life mess and turn it into a week that works.",
      },
    ],
    forYouIf: [
      "You assist someone now and learned by guessing",
      "You want to work as a virtual assistant",
      "You are organised and want a job that uses it",
    ],
    notFor: [
      "You want to learn typing or basic computer skills first",
      "You are looking for company secretary training, which is a legal role",
      "You already support several executives at once",
    ],
    closingLine: "Somebody’s chaos is waiting for you to fix it.",
  },
  {
    title: "CRM Management",
    slug: "crm-management",
    field: "sales-and-customers",
    portrait: "crm",
    homeHeadline: "Be the one who never drops a deal.",
    homeLine: "Set up the system that remembers every customer, every call and every next step.",
    promise: "Turn a messy contact list into sales you can see",
    summary:
      "Learn to set up, clean and run a customer database that people use, so nothing gets forgotten.",
    finishWith: "A working CRM, set up and filled with clean records",
    goodFor: [
      "Sales administrators",
      "operations staff",
      "virtual assistants",
      "small business owners",
    ],
    goesWith: ["lead-generation", "customer-relationship", "executive-assistance"],
    skills: [
      "Set up a CRM around how a team really sells",
      "Clean records nobody trusts",
      "Make the system send the reminders",
      "Show the boss what is about to close",
    ],
    outcomes: [
      "Map how a customer moves from hello to paid",
      "Set up a CRM to match, with no clutter",
      "Clean and merge a messy contact list",
      "Automate the follow-ups people forget",
      "Build a report the team checks every Monday",
    ],
    workSummary:
      "Your final project is a CRM set up for a real or sample business: clean contacts, a sales pipeline, automatic reminders and one clear report.",
    modules: [
      {
        title: "How customers move",
        benefit: "Draw the path from hello to paid",
        summary: "Watch how a business really sells, and name each step.",
      },
      {
        title: "Setting up",
        benefit: "Build it the way people work",
        summary: "Choose the few fields that matter and leave out the rest.",
      },
      {
        title: "Clean records",
        benefit: "Trust what is on the screen",
        summary: "Merge duplicates, fix gaps and agree who keeps it that way.",
      },
      {
        title: "Reminders",
        benefit: "Never forget a follow-up",
        summary: "Let the system create the task, send the note and flag what has gone quiet.",
      },
      {
        title: "Reports",
        benefit: "Answer “how are we doing?” in one look",
        summary: "Show what is open, what is stuck and what is likely to close.",
      },
      {
        title: "Final project",
        benefit: "Hand over a system that works",
        summary: "Set up a full CRM and explain it to someone who will use it.",
      },
    ],
    forYouIf: [
      "Your customer details live in chats, notebooks and three spreadsheets",
      "You are the person everyone asks about “the system”",
      "You want to set up CRMs for clients",
    ],
    notFor: [
      "You want advanced training in one brand of CRM",
      "You want to learn how to talk to customers. See Customer Relationship",
      "You are a software developer building integrations",
    ],
    closingLine: "Every lost follow-up was a sale. Stop losing them.",
  },
  {
    title: "Project Management",
    slug: "project-management",
    field: "running-the-work",
    portrait: "pm",
    homeHeadline: "Be the one who runs the project.",
    homeLine: "Plan it, cost it, lead the team and hand it over finished.",
    promise: "Run a project from first idea to finished job",
    summary:
      "Know what to do on day one, what to do when it goes wrong, and how to finish with everybody still speaking to you.",
    finishWith: "A full project plan, built on a real brief",
    goodFor: ["Team leads", "coordinators", "office managers", "founders"],
    goesWith: ["executive-assistance", "prompt-engineering", "customer-relationship"],
    skills: [
      "Turn a vague request into a plan with dates",
      "Build a budget and defend it in a meeting",
      "See trouble coming and deal with it early",
      "Lead a team that does not report to you",
    ],
    outcomes: [
      "Turn “can you sort this out?” into a plan with dates",
      "Tell a client what a change will cost, without a fight",
      "Spot the one task that decides your finish date",
      "Lead a team that does not report to you",
      "Hand over a finished job with nothing loose",
    ],
    workSummary:
      "Your final project is a full plan: scope, schedule, budget and risks, built from a real brief and marked by your tutor. Show it in an interview, or use it as the template for your next job.",
    modules: [
      {
        title: "Scope",
        benefit: "Say no to the work that was never agreed",
        summary: "Agree what is in, what is out and who decides, before anyone starts.",
      },
      {
        title: "Plans",
        benefit: "Give a date and keep it",
        summary:
          "Break the job into tasks, find the one that decides the finish, and build a schedule.",
      },
      {
        title: "Costs",
        benefit: "Defend your budget in any meeting",
        summary: "Estimate, track what is spent and explain the difference in one minute.",
      },
      {
        title: "Risk",
        benefit: "Stop being surprised",
        summary: "Find what could go wrong, decide who watches it, and act before it costs you.",
      },
      {
        title: "Teams",
        benefit: "Lead people who are not your staff",
        summary: "Run a first meeting, share out the work and have the hard conversation.",
      },
      {
        title: "Reports",
        benefit: "Write updates that get read",
        summary: "Put the decision first and keep it to one page.",
      },
      {
        title: "Closing",
        benefit: "Finish cleanly and get paid",
        summary: "Hand over, collect what is owed and keep the lessons.",
      },
      {
        title: "Final project",
        benefit: "Put it all together",
        summary: "Plan a full project from a real brief. This is the work you take with you.",
      },
    ],
    forYouIf: [
      "You already run projects, but nobody taught you how",
      "You want to move into a coordinator or manager role",
      "You run a business and jobs keep running late",
    ],
    notFor: [
      "You need training for one specific software tool",
      "You are preparing for an outside exam. This course does not replace its syllabus",
      "You have managed large programmes for years",
    ],
    closingLine: "Your next project could be the one that goes right.",
  },
  {
    title: "Customer Relationship",
    slug: "customer-relationship",
    field: "sales-and-customers",
    portrait: "cust",
    homeHeadline: "Be the one who keeps customers.",
    homeLine: "Listen well, fix problems fast and give people a reason to stay.",
    promise: "Turn one-time buyers into people who come back",
    summary:
      "Learn what to say when a customer is happy, unsure or furious, and how to keep them after it.",
    finishWith: "A customer care plan with replies ready to use",
    goodFor: [
      "Customer service staff",
      "account managers",
      "shop and salon owners",
      "front-desk teams",
    ],
    goesWith: ["crm-management", "lead-generation", "executive-assistance"],
    skills: [
      "Hear what a customer is really asking for",
      "Calm an angry one without giving everything away",
      "Fix a problem so it does not come back",
      "Keep in touch in a way people welcome",
    ],
    outcomes: [
      "Ask the question that finds the real problem",
      "Turn a complaint into a second chance",
      "Say no and keep the customer",
      "Check in so people are glad to hear from you",
      "Spot who is about to leave, and act",
    ],
    workSummary:
      "Your final project is a care plan for a real or sample business: the moments that matter, the replies to use, and how to win back a customer who has gone quiet.",
    modules: [
      {
        title: "Listening",
        benefit: "Hear what they did not say",
        summary: "Ask better questions and repeat back what matters.",
      },
      {
        title: "First impressions",
        benefit: "Make the first week count",
        summary: "Set expectations, keep the first promise and check in at the right time.",
      },
      {
        title: "Complaints",
        benefit: "Calm the angry ones",
        summary: "Follow a clear path from “I am furious” to “thank you for sorting it”.",
      },
      {
        title: "Saying no",
        benefit: "Hold the line and keep the customer",
        summary: "Explain a limit kindly, and offer what you can do.",
      },
      {
        title: "Staying in touch",
        benefit: "Be remembered for the right reasons",
        summary: "Plan the small contacts that bring people back.",
      },
      {
        title: "Final project",
        benefit: "Write the care plan",
        summary: "Map one customer’s journey and prepare the words for each moment.",
      },
    ],
    forYouIf: [
      "You deal with customers every day and some days are hard",
      "People buy from you once and never return",
      "You manage a team that answers the phone or the chat",
    ],
    notFor: [
      "You want to learn customer software. See CRM Management",
      "You need to find new customers first. See Lead Generation",
      "You want legal advice about consumer complaints",
    ],
    closingLine: "The customers you keep are the business you build.",
  },
  {
    title: "Prompt Engineering",
    slug: "prompt-engineering",
    field: "working-with-ai",
    portrait: "prompt",
    homeHeadline: "Be the one who gets real work out of AI.",
    homeLine: "Tell AI tools exactly what you need, check what comes back and save hours.",
    promise: "Get useful work from AI, not just clever answers",
    summary:
      "Learn to brief an AI tool the way you would brief a good colleague, and to catch it when it is wrong.",
    finishWith: "A tested set of prompts for your own job",
    goodFor: ["Writers", "analysts", "assistants", "marketers", "managers"],
    goesWith: ["executive-assistance", "lead-generation", "project-management"],
    skills: [
      "Write a brief that an AI tool can follow",
      "Give examples that fix the result",
      "Catch mistakes before anyone else sees them",
      "Build prompts your whole team can reuse",
    ],
    outcomes: [
      "Turn a vague ask into a clear brief",
      "Improve a weak answer in two steps, not ten",
      "Check facts, sums and sources before you use them",
      "Know what should never go into an AI tool",
      "Save hours on work you do every week",
    ],
    workSummary:
      "Your final project is a set of prompts for work you really do: each one written, tested on real examples, improved, and explained so a colleague can use it.",
    modules: [
      {
        title: "How it works",
        benefit: "Know what it can and cannot do",
        summary: "See why AI tools sound sure when they are wrong, and what that means for you.",
      },
      {
        title: "The brief",
        benefit: "Ask once and get it right",
        summary: "Give the role, the task, the facts and the shape of the answer.",
      },
      {
        title: "Examples",
        benefit: "Show it what good looks like",
        summary: "Use two or three examples to fix tone, length and format.",
      },
      {
        title: "Checking",
        benefit: "Never be caught by a made-up fact",
        summary: "Test the answer, trace the claims and keep private information out.",
      },
      {
        title: "Bigger jobs",
        benefit: "Split a hard task into easy ones",
        summary: "Chain steps together and keep control of each one.",
      },
      {
        title: "Final project",
        benefit: "Build your own prompt library",
        summary: "Write, test and improve prompts for your real work.",
      },
    ],
    forYouIf: [
      "You use AI tools but the answers are never quite right",
      "You write, research or report for a living",
      "You want your team to use AI safely",
    ],
    notFor: [
      "You want to build AI models or write code",
      "You want a tool that needs no checking. None exists",
      "You are not allowed to use AI tools at work",
    ],
    closingLine: "The tool is ready. Learn how to ask.",
  },
] as const;
