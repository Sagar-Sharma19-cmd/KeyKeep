import { createStoredValue } from "@/lib/utils/stored-value";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}

const token = createStoredValue("token");
const user = createStoredValue("user");

let expired = false;

export const getToken = token.get;
export const subscribeToToken = token.subscribe;
export const getStoredUser = user.get;
export const subscribeToUser = user.subscribe;

/** Google sign-in returns only a token, so the user can be null. */
export function startSession(newToken: string, newUser: SessionUser | null) {
  expired = false;
  // The user is written first so that token subscribers never see the previous user.
  user.set(newUser ? JSON.stringify(newUser) : null);
  token.set(newToken);
}

export function endSession() {
  expired = false;
  user.set(null);
  token.set(null);
}

/** Ends the session after a 401, unless the user has signed in again since that request was sent. */
export function expireSession(rejectedToken: string) {
  if (token.get() !== rejectedToken) {
    return;
  }
  endSession();
  expired = true;
}

export function wasSessionExpired() {
  return expired;
}
