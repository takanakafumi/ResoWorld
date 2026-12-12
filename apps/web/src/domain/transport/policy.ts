import { z } from "zod";

export const DataTransportPolicySchema = z.object({
  storage: z.enum(["local", "server", "hybrid"]),
  analysis: z.enum(["local", "server", "hybrid"]),
  contextScope: z.enum([
    "minimum-brief",
    "selected-records",
    "full-dataset",
  ]),
  providerIds: z.array(z.string().trim().min(1)).default([]),
});

export type DataTransportPolicy = z.infer<typeof DataTransportPolicySchema>;

