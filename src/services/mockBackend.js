/**
 * Mock backend simulating a Firebase/Supabase matchmaking queue.
 *
 * Suggested Supabase schema (replace the functions below with real calls):
 *
 *   queue    (id uuid pk, user_id uuid, status text['waiting'|'matched'], created_at timestamptz)
 *   matches  (id uuid pk, user_a uuid, user_b uuid null, opponent_type text['human'|'ai'], created_at timestamptz)
 *   messages (id uuid pk, match_id uuid fk, sender_id uuid null, body text, created_at timestamptz)
 *
 * For real humans: subscribe with supabase.channel(`match:${matchId}`)
 *   .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages',
 *        filter: `match_id=eq.${matchId}` }, handler).subscribe()
 */

const HUMAN_REPLIES = [
  'hey! honestly kinda tired, i have a midterm tomorrow [sad]',
  'haha yeah i get that [happy]',
  'hmm not sure what you mean? [confused]',
  'i usually just study at the library or hang with my dog [dog]',
  'ugh that is so annoying [angry]',
  'lol probably pizza, always pizza',
  'idk, ask me something else',
];

const randomBetween = (min, max) => Math.floor(min + Math.random() * (max - min));

/** Generates a lightweight unique id (no extra dependency). */
export const createId = (prefix = 'id') =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/**
 * Simulates joining the queue and waiting for another human.
 * Resolves with a peer after a random delay (may exceed the matchmaking timeout,
 * in which case the screen falls back to the AI).
 * @returns {{ promise: Promise<{id: string, nickname: string}>, cancel: () => void }}
 */
export function joinHumanQueue() {
  let timer;
  let rejectFn;
  const promise = new Promise((resolve, reject) => {
    rejectFn = reject;
    timer = setTimeout(
      () => resolve({ id: createId('user'), nickname: 'Anonymous student' }),
      randomBetween(1200, 6500)
    );
  });
  const cancel = () => {
    clearTimeout(timer);
    rejectFn?.(new Error('Queue cancelled'));
  };
  return { promise, cancel };
}

/** Simulates the other human's reply (stand-in for a realtime subscription). */
export async function fetchHumanReply() {
  await new Promise((r) => setTimeout(r, randomBetween(400, 1200)));
  return HUMAN_REPLIES[randomBetween(0, HUMAN_REPLIES.length)];
}
