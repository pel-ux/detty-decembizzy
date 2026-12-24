export type BoxState = "wrapped" | "taken" | "open" | "waiting";

const COLORS = [
  { body: "bg-santa", ribbon: "bg-gold" },
  { body: "bg-pine", ribbon: "bg-santa" },
  { body: "bg-gold", ribbon: "bg-santa-dark" },
  { body: "bg-berry", ribbon: "bg-gold" },
  { body: "bg-holly", ribbon: "bg-cream" },
  { body: "bg-santa-dark", ribbon: "bg-cream" },
] as const;

const CAPTIONS: Record<BoxState, string> = { wrapped: "", taken: "Taken", open: "Unwrapped!", waiting: "Waiting" };

type Props = { name: string; index: number; state: BoxState; selected: boolean; onClick: () => void };

export function GiftBox({ name, index, state, selected, onClick }: Props) {
  const c = COLORS[index % COLORS.length];
  const caption = CAPTIONS[state];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={caption ? `${name}, ${caption}` : name}
      className="group flex w-24 flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
    >
      <span
        className={`relative block h-20 w-20 rounded-md shadow-lg transition duration-200 group-hover:-translate-y-1 ${c.body} ${
          selected ? "ring-4 ring-gold" : ""
        } ${state === "taken" ? "opacity-70" : ""} ${state === "open" ? "animate-pop-in" : ""}`}
      >
        <span aria-hidden="true" className={`absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 ${c.ribbon}`} />
        <span aria-hidden="true" className={`absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 ${c.ribbon}`} />
        <span aria-hidden="true" className="absolute -top-3 left-1/2 flex -translate-x-1/2 gap-0.5">
          <span className={`h-4 w-4 rounded-full ring-1 ring-black/10 ${c.ribbon}`} />
          <span className={`h-4 w-4 rounded-full ring-1 ring-black/10 ${c.ribbon}`} />
        </span>
        {state === "taken" && (
          <span aria-hidden="true" className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-white text-xs font-bold text-pine shadow">
            ✓
          </span>
        )}
        {state === "open" && (
          <span aria-hidden="true" className="absolute -right-2 -top-3 text-lg">
            ✨
          </span>
        )}
      </span>
      <span className="mt-2 w-24 truncate text-center text-xs font-semibold text-cream">{name}</span>
      {caption && <span className="text-[11px] text-gold">{caption}</span>}
    </button>
  );
}