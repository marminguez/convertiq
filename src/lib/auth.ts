export const USERS = [
  {
    id: "1",
    name: "Free User",
    email: "free@convertiq.com",
    password: "free1234",
    plan: "free",
    analysesUsed: 0,
    analysesLimit: 1
  },
  {
    id: "2",
    name: "Starter User",
    email: "starter@convertiq.com",
    password: "starter1234",
    plan: "starter",
    analysesUsed: 0,
    analysesLimit: 10
  },
  {
    id: "3",
    name: "Pro User",
    email: "pro@convertiq.com",
    password: "pro1234",
    plan: "pro",
    analysesUsed: 0,
    analysesLimit: 999999
  },
  {
    id: "4",
    name: "Agency User",
    email: "agency@convertiq.com",
    password: "agency1234",
    plan: "agency",
    analysesUsed: 0,
    analysesLimit: 999999
  }
];

export type UserProfile = typeof USERS[0];

export function getSession(): UserProfile | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem("current_convertiq_user");
  if (!stored) return null;
  try {
    return JSON.parse(stored) as UserProfile;
  } catch {
    return null;
  }
}

export function saveSession(user: UserProfile) {
  if (typeof window === "undefined") return;
  localStorage.setItem("current_convertiq_user", JSON.stringify(user));
}

export function clearSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("current_convertiq_user");
}

export function updateAnalysesUsed(userId: string, currentUsed: number) {
  if (typeof window === "undefined") return;
  const session = getSession();
  if (session && session.id === userId) {
    session.analysesUsed = currentUsed + 1;
    saveSession(session);
    return session.analysesUsed;
  }
  return 0;
}
