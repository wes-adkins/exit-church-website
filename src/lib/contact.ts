/** What a message can be about. The keys are used in links, such as /contact?topic=baptism. */
export const topics = {
  question: { en: 'A question', es: 'Una pregunta' },
  visit: { en: 'I’m planning a visit', es: 'Quiero visitar' },
  help: { en: 'I’d like to help', es: 'Quiero ayudar' },
  idea: { en: 'An idea for Anderson', es: 'Una idea para Anderson' },
  baptism: { en: 'Baptism', es: 'Bautismo' },
  men: { en: 'Men of Valor', es: 'Men of Valor' },
  ignite: { en: 'Ignite Youth', es: 'Ignite Youth' },
  cafe: { en: 'The Eleventh Hour Cafe', es: 'El Eleventh Hour Cafe' },
  privacy: { en: 'My information', es: 'Mi información' },
} as const;
export type Topic = keyof typeof topics;

/** A link to the form with its subject chosen, and optionally the first line of the message. */
export const contactAbout = (topic: Topic, about = '') =>
  `/contact?topic=${topic}${about ? `&about=${encodeURIComponent(about)}` : ''}`;

export const limits = { name: 100, email: 200, phone: 40, message: 5000 } as const;

export interface Message {
  name: string;
  email: string;
  phone: string;
  topic: Topic;
  message: string;
}

// Invisible characters that can disguise text, such as by making it read backwards. Tabs and line breaks are fine.
const hidden = /[\0-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;

/** Checks what came from the form. Returns the message, or the name of the first field that needs fixing. */
export function readMessage(data: FormData): { message: Message } | { problem: keyof Message } {
  const get = (name: string) => {
    const value = data.get(name);
    return typeof value === 'string' ? value.replace(hidden, '').trim() : '';
  };
  // One line each, so nothing can be slipped into the email's subject or address.
  const line = (name: string) => get(name).replace(/\s+/g, ' ');
  const topic = line('topic') || 'question';
  const message = { name: line('name'), email: line('email'), phone: line('phone'), message: get('message') };
  if (!message.name || message.name.length > limits.name) return { problem: 'name' };
  if (message.email.length > limits.email || !/^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:".]+$/.test(message.email)) return { problem: 'email' };
  if (message.phone.length > limits.phone) return { problem: 'phone' };
  if (!Object.hasOwn(topics, topic)) return { problem: 'topic' };
  if (!message.message || message.message.length > limits.message) return { problem: 'message' };
  return { message: { ...message, topic: topic as Topic } };
}
