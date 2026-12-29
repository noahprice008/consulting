/** Which blocks of time could be saved, in each picture. Decoration only: the words under it say the same. */
const DAY = [45, 70, 90, 60, 100, 80, 95, 65, 50, 30];
const SAVE = {
  day: [1, 4, 8],
  week: [2, 6, 11, 13, 19, 22],
  month: [1, 8, 12, 17, 22, 26, 30, 33],
};

/** A day in hours, a week in working days or a month in days, with the time that could be saved picked out. */
export function ReviewSpan({ span }: { span: "day" | "week" | "month" }) {
  const count = span === "day" ? DAY.length : span === "week" ? 25 : 35;
  return (
    <div aria-hidden="true" className={`span span-${span}`}>
      {Array.from({ length: count }, (_, i) => (
        <i key={i} data-save={SAVE[span].includes(i) || undefined} style={span === "day" ? { height: `${DAY[i]}%` } : undefined} />
      ))}
    </div>
  );
}
