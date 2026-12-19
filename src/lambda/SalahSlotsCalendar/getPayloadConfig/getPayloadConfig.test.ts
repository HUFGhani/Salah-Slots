import { getPayloadConfig } from "./getPayloadConfig";

describe("getPayloadConfig", () => {
  it("returns the current month and year in the UK timezone", async () => {
    jest.useFakeTimers().setSystemTime(new Date("2025-03-31T23:30:00Z"));
    const { month, year } = await getPayloadConfig();
    expect(month).toBe("April");
    expect(year).toBe("2025");
    jest.useRealTimers();
  });
});
