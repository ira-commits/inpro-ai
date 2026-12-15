import { createTRPCRouter } from "./trpc";
import { consultantsRouter } from "./routers/consultants";
import { sessionsRouter } from "./routers/sessions";
import { agentRouter } from "./routers/agent";
import { servicesRouter } from "./routers/services";
import { automationsRouter } from "./routers/automations";
import { knowledgeRouter } from "./routers/knowledge";
import { payoutsRouter } from "./routers/payouts";

export const appRouter = createTRPCRouter({
  consultants: consultantsRouter,
  sessions: sessionsRouter,
  agent: agentRouter,
  services: servicesRouter,
  automations: automationsRouter,
  knowledge: knowledgeRouter,
  payouts: payoutsRouter,
});

export type AppRouter = typeof appRouter;
