/**
 * Every piece of text written by a user (questions, options, usernames) goes
 * through here: control and bidi-override characters are stripped, direction
 * is isolated with <bdi>, and it is only ever rendered as a text node.
 */
const UNSAFE = /[\u0000-\u0008\u000B-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

export function cleanUserText(s: string, max = 400) {
  const t = s.replace(UNSAFE, "");
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

export function UserText({ children, max }: { children: string; max?: number }) {
  return <bdi>{cleanUserText(children, max)}</bdi>;
}

export function Handle({ name }: { name: string }) {
  return (
    <span className="ledger handle">
      @<bdi>{cleanUserText(name, 40)}</bdi>
    </span>
  );
}
