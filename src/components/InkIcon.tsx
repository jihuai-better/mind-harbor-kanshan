const directions = { back: "180deg", external: "-42deg" } as const;
const symbols = [
  "mail", "nib", "compass", "audio", "settings", "message", "send", "mic",
  "book", "help", "moon", "sun", "check", "close", "arrow", "download",
] as const;
type Symbol = (typeof symbols)[number] | keyof typeof directions;

export function InkIcon({ name, className = "" }: { name: Symbol; className?: string }) {
  const direction = name === "back" || name === "external" ? directions[name] : undefined;
  const cell = symbols.indexOf(name === "back" || name === "external" ? "arrow" : name);
  return (
    <span
      aria-hidden="true"
      className={"ink-icon " + className}
      style={{
        maskPosition: (cell % 4) * 100 / 3 + "% " + Math.floor(cell / 4) * 100 / 3 + "%",
        rotate: direction,
      }}
    />
  );
}
