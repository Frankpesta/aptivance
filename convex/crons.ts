import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Quiet hours in Lagos, which is always one hour ahead of UTC
crons.daily("auth.cleanUp", { hourUTC: 2, minuteUTC: 0 }, internal.auth.internal.cleanUp, {});
crons.daily("emails.cleanUp", { hourUTC: 2, minuteUTC: 15 }, internal.emails.queue.cleanUp, {});

export default crons;
