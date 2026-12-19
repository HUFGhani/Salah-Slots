import { fetchSalahTimeTable } from "./SalahSlotsCalendar";
import { generateIcs } from "./generateIcs";
import { parseSalahTime } from "./parseSalahTime";

const integrationTest = process.env.RUN_INTEGRATION_TESTS === "1" ? it : it.skip;

integrationTest(
  "fetches a published timetable and parses it into prayer calendar events",
  async () => {
    // Use a published month because the mosque may not have posted the current
    // month's timetable yet. The handler's automatic month selection is covered
    // by SalahSlotsCalendar.test.ts.
    const html = await fetchSalahTimeTable("March", "2025");
    const timetable = parseSalahTime(html);
    const calendar = generateIcs(timetable, "2025");

    expect(timetable.length).toBeGreaterThan(0);
    expect(calendar).toContain("BEGIN:VCALENDAR");
    expect(calendar).toContain("END:VCALENDAR");
    expect(calendar).toMatch(/BEGIN:VEVENT/);
    expect(calendar).toMatch(/SUMMARY:.*Prayer Time/);
  },
  30_000,
);
