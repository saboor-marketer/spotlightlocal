import type { CurrentUser } from "@/lib/auth";
import type { ClientProfile } from "@/db/schema";

export type ClientSectionProps = {
  user: CurrentUser;
  clientProfile: ClientProfile | null;
  query: Record<string, string | string[] | undefined>;
  id?: string;
};

export function param(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}