import { cache } from "react";

export const createTRPCContext = cache(async () => {
  return {
    db: null,
  };
});
