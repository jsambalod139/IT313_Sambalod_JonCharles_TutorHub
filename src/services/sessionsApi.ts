import { sessions } from '@/data/sessions';

import type { TutorSession } from '@/types/tutoring';

export async function getSessions(): Promise<TutorSession[]> {
  return sessions;
}

export async function getSessionById(
  sessionId: number,
): Promise<TutorSession> {
  const session = sessions.find(
    (item) => item.id === sessionId,
  );

  if (!session) {
    throw new Error('Session not found.');
  }

  return session;
}