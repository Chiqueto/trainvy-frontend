import { cache } from "react";
import { headers } from "next/headers";
import { authClient } from "./auth-client";
import {
  getCommercialContext,
  getUserTrainData,
} from "./api/fetch-generated";

export const getCachedSession = cache(async () => {
  return authClient.getSession({
    fetchOptions: {
      headers: await headers(),
    },
  });
});

export const getCachedCommercialContext = cache(async () => {
  return getCommercialContext({ cache: "no-store" });
});

export const getCachedUserTrainData = cache(async () => {
  return getUserTrainData({ cache: "no-store" });
});
