import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { launchImages } from "./launch-images";

describe("launch images", () => {
  it("lists a light and a dark image per iPhone size, and every file exists", () => {
    expect(launchImages.length).toBe(22);
    for (const { url, media } of launchImages) {
      expect(existsSync(join(process.cwd(), "public", url))).toBe(true);
      // The PNG header holds the pixel size: it must be the CSS size times the ratio from the media query.
      const [, w, h, r] = media.match(
        /device-width: (\d+)px.*device-height: (\d+)px.*ratio: (\d)/,
      )!;
      const png = readFileSync(join(process.cwd(), "public", url));
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([+w * +r, +h * +r]);
      expect(url).toContain(`${w}x${h}-${r}x-`);
      expect(media).toMatch(/prefers-color-scheme: (light|dark)\)$/);
    }
    expect(new Set(launchImages.map((i) => i.media)).size).toBe(launchImages.length);
  });
});
