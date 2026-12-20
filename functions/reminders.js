export function digest(items, today) {
  const due = [];
  for (const item of items) {
    if (!item || typeof item.name !== "string") continue;
    const dates = [Date.parse(item.exp)];
    if (item.open && Number(item.after) > 0) {
      dates.push(Date.parse(item.open) + Number(item.after) * 86400000);
    }
    const remaining =
      (Math.min(...dates.filter(Number.isFinite)) - Date.parse(today)) /
      86400000;
    if (remaining >= 0 && remaining <= 3)
      due.push({ name: item.name.slice(0, 40), remaining });
  }
  if (!due.length) return null;
  due.sort((a, b) => a.remaining - b.remaining);
  const labels = ["today", "tomorrow", "in two days", "in three days"];
  const body = due
    .slice(0, 3)
    .map(({ name, remaining }) => name + " · " + labels[remaining])
    .join(", ");
  return {
    title: "Sprout · Check your kitchen",
    body: body + (due.length > 3 ? " and " + (due.length - 3) + " more" : ""),
  };
}
