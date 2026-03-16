import { initTRPC } from "@trpc/server";
import { createTRPCContext } from "./index";

const t = initTRPC.create();

export const createTRPCRouter = t.router;
export const createCallerFactory = t.createCallerFactory;
export const baseProcedure = t.procedure;
