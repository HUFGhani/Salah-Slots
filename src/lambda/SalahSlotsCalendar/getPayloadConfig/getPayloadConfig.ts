import { DateTime } from "luxon";

export const getPayloadConfig = async (): Promise<{
  month: string;
  year: string;
}> => {
  const now = DateTime.now().setZone("Europe/London");
  return { month: now.toFormat("LLLL"), year: now.toFormat("yyyy") };
};
