import type { Session, User } from "@supabase/supabase-js";

export interface AuthContext {
  session: Session | null;
  user: User | null;
}

export const defaultAuthContext: AuthContext = {
  session: null,
  user: null,
};
