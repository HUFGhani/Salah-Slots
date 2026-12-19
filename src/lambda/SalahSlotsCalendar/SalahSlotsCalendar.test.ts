import { handler } from "./SalahSlotsCalendar";

describe("calendar request end to end", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.useRealTimers();
  });

  it("fetches the current UK month and returns its calendar", async () => {
    jest.useFakeTimers().setSystemTime(new Date("2025-06-01T12:00:00Z"));

    const cells = [
      "2", "MON", "", "10.00", "", "", "10.00", "10.00", "", "10.00", "", "", "", "10.00",
    ];
    const html = `<table><tr><th>Header</th></tr><tr><td>June</td></tr><tr>${cells
      .map((cell) => `<td>${cell}</td>`)
      .join("")}</tr></table>`;
    const fetchMock = jest.fn().mockResolvedValue({ text: async () => html });
    global.fetch = fetchMock as unknown as typeof fetch;

    const response = await handler({} as never, {} as never);

    expect(fetchMock).toHaveBeenCalledWith(
      "https://manchestercentralmosque.org/wp-admin/admin-ajax.php",
      expect.objectContaining({
        method: "POST",
        body: "current_file=June+2025&action=mcm_get_month_file",
      }),
    );
    expect(response.statusCode).toBe(200);
    expect(response.headers["Content-Type"]).toBe("text/calendar; charset=utf-8");
    expect(response.body).toContain("BEGIN:VCALENDAR");
    expect(response.body).toContain("Fajar Prayer Time");
    expect(response.body).toContain("DTSTART:20250602T090000Z");
  });
});
