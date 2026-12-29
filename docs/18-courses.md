# The six courses

Aptivance teaches these six courses. **The titles were given by Franklin on 26 December 2026. Everything else here is draft copy written for the design.** Florence must confirm or replace it before launch, because the site must not promise something a course does not teach.

Use this file for seed data and for the public pages. Field names match `courses` and `modules` in `04-data-model.md`.

**Two titles sound alike.** In this draft, CRM Management is about the system that stores customers, and Customer Relationship is about how you treat them. Each page points to the other. Ask Florence whether that split matches what she teaches.

## Fields

| Field | Courses |
|---|---|
| Sales and customers | Lead Generation, CRM Management, Customer Relationship |
| Running the work | Executive Assistance, Project Management |
| Working with AI | Prompt Engineering |

The grouping is a proposal. With only six courses, the home page lists courses by name and uses fields only as filters on the Courses page.

## Lead Generation

| | |
|---|---|
| Slug | `lead-generation` |
| Field | Sales and customers |
| Portrait | `design/art/lead.svg` |
| Screen | `design/CourseLead.dc.html` |
| Home headline | Be the one who brings in the clients. |
| Line under it | Find people who need what you sell, and start conversations that lead somewhere. |
| `promise` | Fill your week with people worth calling |
| `summary` | Know who to look for, where they are and what to say, so the next client is not left to luck. |
| `finishWith` | A list of real prospects and the messages to reach them |
| `goodFor` | Sales staff, freelancers, business owners, marketers |
| Goes well with | CRM Management, Customer Relationship, Prompt Engineering |

**`skills`, home page list, "What do you want to be good at?"**

- Describe exactly who you want to sell to
- Build a list of real people, not random numbers
- Write a first message that gets a reply
- Tell a serious buyer from a time-waster

**`outcomes`, on the course page**

- Describe your best customer in three lines
- Build a list of people who fit, with the right contact
- Write a first message that earns a reply
- Follow up without becoming a nuisance
- Tell which leads deserve your time today

**`workSummary`, the work they make**: Your final project is a working prospect list for a real business, with a message and follow-up plan for each kind of buyer. You can start using it the same week.

| Module | `benefit` | `summary` |
|---|---|---|
| Who to look for | Stop selling to everyone | Look at who already buys and why, and turn it into a clear picture of who to find next. |
| Where they are | Find them without buying a list | Search the places your buyers already gather, and record what you find properly. |
| First message | Get a reply from a stranger | Open with their problem, keep it short, and ask for one small thing. |
| Following up | Stay in touch without begging | Plan the second, third and fourth contact so each one gives them something. |
| Sorting | Spend your time on the right people | Ask the few questions that show who is ready, who is not yet, and who never will be. |
| Final project | Build a list you can sell from | Choose a business, find its prospects and write the messages. This is the work you take with you. |

**`forYouIf`**

- You sell something and wait for people to find you
- You want to offer lead generation as a service
- You are in sales and your list has run dry

**`notFor`**

- You want to run paid adverts. This course is about finding and contacting people directly
- You are looking for contact lists to buy
- You already lead an outbound sales team

**`closingLine`**: Your next client is out there. Go and find them.

## Executive Assistance

| | |
|---|---|
| Slug | `executive-assistance` |
| Field | Running the work |
| Portrait | `design/art/ea.svg` |
| Screen | `design/CourseEA.dc.html` |
| Home headline | Be the one who keeps it all running. |
| Line under it | Run a busy person’s calendar, inbox and travel so well that they stop worrying. |
| `promise` | Be the person a busy boss cannot do without |
| `summary` | Learn to see the problem coming, sort it quietly and hand over a day that works. |
| `finishWith` | An assistant’s handbook for a real executive’s week |
| `goodFor` | Office assistants, secretaries, virtual assistants, people returning to work |
| Goes well with | Project Management, Prompt Engineering, Customer Relationship |

**`skills`, home page list, "What do you want to be good at?"**

- Run a crowded calendar without clashes
- Clear an inbox that is not your own
- Prepare a meeting so it ends with decisions
- Handle private matters and difficult people calmly

**`outcomes`, on the course page**

- Plan a week that protects the important work
- Sort an inbox into act, answer and ignore
- Prepare a one-page brief before any meeting
- Book a trip that survives a delay
- Say no on someone’s behalf, politely

**`workSummary`, the work they make**: Your final project is a full handbook for one executive: calendar rules, inbox system, meeting brief and travel plan. Show it in an interview to prove how you work.

| Module | `benefit` | `summary` |
|---|---|---|
| The role | Know what they really need from you | Learn how a busy person works, and agree what you decide, what you ask and what you leave. |
| Calendar | End the double bookings | Set rules for the week, protect focus time and move meetings without upsetting anyone. |
| Inbox and messages | Answer for someone else, in their voice | Sort, draft and chase, and know which message cannot wait. |
| Meetings and travel | Get them there, ready | Write the brief, book the trip and have a plan for when it goes wrong. |
| Trust | Be told things in confidence | Handle private information, awkward callers and last-minute changes with care. |
| Final project | Run a full week | Take one executive’s real-life mess and turn it into a week that works. |

**`forYouIf`**

- You assist someone now and learned by guessing
- You want to work as a virtual assistant
- You are organised and want a job that uses it

**`notFor`**

- You want to learn typing or basic computer skills first
- You are looking for company secretary training, which is a legal role
- You already support several executives at once

**`closingLine`**: Somebody’s chaos is waiting for you to fix it.

## CRM Management

| | |
|---|---|
| Slug | `crm-management` |
| Field | Sales and customers |
| Portrait | `design/art/crm.svg` |
| Screen | `design/CourseCRM.dc.html` |
| Home headline | Be the one who never drops a deal. |
| Line under it | Set up the system that remembers every customer, every call and every next step. |
| `promise` | Turn a messy contact list into sales you can see |
| `summary` | Learn to set up, clean and run a customer database that people use, so nothing gets forgotten. |
| `finishWith` | A working CRM, set up and filled with clean records |
| `goodFor` | Sales administrators, operations staff, virtual assistants, small business owners |
| Goes well with | Lead Generation, Customer Relationship, Executive Assistance |

**`skills`, home page list, "What do you want to be good at?"**

- Set up a CRM around how a team really sells
- Clean records nobody trusts
- Make the system send the reminders
- Show the boss what is about to close

**`outcomes`, on the course page**

- Map how a customer moves from hello to paid
- Set up a CRM to match, with no clutter
- Clean and merge a messy contact list
- Automate the follow-ups people forget
- Build a report the team checks every Monday

**`workSummary`, the work they make**: Your final project is a CRM set up for a real or sample business: clean contacts, a sales pipeline, automatic reminders and one clear report.

| Module | `benefit` | `summary` |
|---|---|---|
| How customers move | Draw the path from hello to paid | Watch how a business really sells, and name each step. |
| Setting up | Build it the way people work | Choose the few fields that matter and leave out the rest. |
| Clean records | Trust what is on the screen | Merge duplicates, fix gaps and agree who keeps it that way. |
| Reminders | Never forget a follow-up | Let the system create the task, send the note and flag what has gone quiet. |
| Reports | Answer “how are we doing?” in one look | Show what is open, what is stuck and what is likely to close. |
| Final project | Hand over a system that works | Set up a full CRM and explain it to someone who will use it. |

**`forYouIf`**

- Your customer details live in chats, notebooks and three spreadsheets
- You are the person everyone asks about “the system”
- You want to set up CRMs for clients

**`notFor`**

- You want advanced training in one brand of CRM
- You want to learn how to talk to customers. See Customer Relationship
- You are a software developer building integrations

**`closingLine`**: Every lost follow-up was a sale. Stop losing them.

## Project Management

| | |
|---|---|
| Slug | `project-management` |
| Field | Running the work |
| Portrait | `design/art/pm.svg` |
| Screen | `design/Course.dc.html` |
| Home headline | Be the one who runs the project. |
| Line under it | Plan it, cost it, lead the team and hand it over finished. |
| `promise` | Run a project from first idea to finished job |
| `summary` | Know what to do on day one, what to do when it goes wrong, and how to finish with everybody still speaking to you. |
| `finishWith` | A full project plan, built on a real brief |
| `goodFor` | Team leads, coordinators, office managers, founders |
| Goes well with | Executive Assistance, Prompt Engineering, Customer Relationship |

**`skills`, home page list, "What do you want to be good at?"**

- Turn a vague request into a plan with dates
- Build a budget and defend it in a meeting
- See trouble coming and deal with it early
- Lead a team that does not report to you

**`outcomes`, on the course page**

- Turn “can you sort this out?” into a plan with dates
- Tell a client what a change will cost, without a fight
- Spot the one task that decides your finish date
- Lead a team that does not report to you
- Hand over a finished job with nothing loose

**`workSummary`, the work they make**: Your final project is a full plan: scope, schedule, budget and risks, built from a real brief and marked by your tutor. Show it in an interview, or use it as the template for your next job.

| Module | `benefit` | `summary` |
|---|---|---|
| Scope | Say no to the work that was never agreed | Agree what is in, what is out and who decides, before anyone starts. |
| Plans | Give a date and keep it | Break the job into tasks, find the one that decides the finish, and build a schedule. |
| Costs | Defend your budget in any meeting | Estimate, track what is spent and explain the difference in one minute. |
| Risk | Stop being surprised | Find what could go wrong, decide who watches it, and act before it costs you. |
| Teams | Lead people who are not your staff | Run a first meeting, share out the work and have the hard conversation. |
| Reports | Write updates that get read | Put the decision first and keep it to one page. |
| Closing | Finish cleanly and get paid | Hand over, collect what is owed and keep the lessons. |
| Final project | Put it all together | Plan a full project from a real brief. This is the work you take with you. |

**`forYouIf`**

- You already run projects, but nobody taught you how
- You want to move into a coordinator or manager role
- You run a business and jobs keep running late

**`notFor`**

- You need training for one specific software tool
- You are preparing for an outside exam. This course does not replace its syllabus
- You have managed large programmes for years

**`closingLine`**: Your next project could be the one that goes right.

## Customer Relationship

| | |
|---|---|
| Slug | `customer-relationship` |
| Field | Sales and customers |
| Portrait | `design/art/cust.svg` |
| Screen | `design/CourseCustomer.dc.html` |
| Home headline | Be the one who keeps customers. |
| Line under it | Listen well, fix problems fast and give people a reason to stay. |
| `promise` | Turn one-time buyers into people who come back |
| `summary` | Learn what to say when a customer is happy, unsure or furious, and how to keep them after it. |
| `finishWith` | A customer care plan with replies ready to use |
| `goodFor` | Customer service staff, account managers, shop and salon owners, front-desk teams |
| Goes well with | CRM Management, Lead Generation, Executive Assistance |

**`skills`, home page list, "What do you want to be good at?"**

- Hear what a customer is really asking for
- Calm an angry one without giving everything away
- Fix a problem so it does not come back
- Keep in touch in a way people welcome

**`outcomes`, on the course page**

- Ask the question that finds the real problem
- Turn a complaint into a second chance
- Say no and keep the customer
- Check in so people are glad to hear from you
- Spot who is about to leave, and act

**`workSummary`, the work they make**: Your final project is a care plan for a real or sample business: the moments that matter, the replies to use, and how to win back a customer who has gone quiet.

| Module | `benefit` | `summary` |
|---|---|---|
| Listening | Hear what they did not say | Ask better questions and repeat back what matters. |
| First impressions | Make the first week count | Set expectations, keep the first promise and check in at the right time. |
| Complaints | Calm the angry ones | Follow a clear path from “I am furious” to “thank you for sorting it”. |
| Saying no | Hold the line and keep the customer | Explain a limit kindly, and offer what you can do. |
| Staying in touch | Be remembered for the right reasons | Plan the small contacts that bring people back. |
| Final project | Write the care plan | Map one customer’s journey and prepare the words for each moment. |

**`forYouIf`**

- You deal with customers every day and some days are hard
- People buy from you once and never return
- You manage a team that answers the phone or the chat

**`notFor`**

- You want to learn customer software. See CRM Management
- You need to find new customers first. See Lead Generation
- You want legal advice about consumer complaints

**`closingLine`**: The customers you keep are the business you build.

## Prompt Engineering

| | |
|---|---|
| Slug | `prompt-engineering` |
| Field | Working with AI |
| Portrait | `design/art/prompt.svg` |
| Screen | `design/CoursePrompt.dc.html` |
| Home headline | Be the one who gets real work out of AI. |
| Line under it | Tell AI tools exactly what you need, check what comes back and save hours. |
| `promise` | Get useful work from AI, not just clever answers |
| `summary` | Learn to brief an AI tool the way you would brief a good colleague, and to catch it when it is wrong. |
| `finishWith` | A tested set of prompts for your own job |
| `goodFor` | Writers, analysts, assistants, marketers, managers |
| Goes well with | Executive Assistance, Lead Generation, Project Management |

**`skills`, home page list, "What do you want to be good at?"**

- Write a brief that an AI tool can follow
- Give examples that fix the result
- Catch mistakes before anyone else sees them
- Build prompts your whole team can reuse

**`outcomes`, on the course page**

- Turn a vague ask into a clear brief
- Improve a weak answer in two steps, not ten
- Check facts, sums and sources before you use them
- Know what should never go into an AI tool
- Save hours on work you do every week

**`workSummary`, the work they make**: Your final project is a set of prompts for work you really do: each one written, tested on real examples, improved, and explained so a colleague can use it.

| Module | `benefit` | `summary` |
|---|---|---|
| How it works | Know what it can and cannot do | See why AI tools sound sure when they are wrong, and what that means for you. |
| The brief | Ask once and get it right | Give the role, the task, the facts and the shape of the answer. |
| Examples | Show it what good looks like | Use two or three examples to fix tone, length and format. |
| Checking | Never be caught by a made-up fact | Test the answer, trace the claims and keep private information out. |
| Bigger jobs | Split a hard task into easy ones | Chain steps together and keep control of each one. |
| Final project | Build your own prompt library | Write, test and improve prompts for your real work. |

**`forYouIf`**

- You use AI tools but the answers are never quite right
- You write, research or report for a living
- You want your team to use AI safely

**`notFor`**

- You want to build AI models or write code
- You want a tool that needs no checking. None exists
- You are not allowed to use AI tools at work

**`closingLine`**: The tool is ready. Learn how to ask.
