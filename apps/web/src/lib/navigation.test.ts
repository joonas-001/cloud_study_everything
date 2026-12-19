import { describe, expect, it } from "vitest";

import { getActiveMobileSection, getActiveSection } from "./navigation";

describe("navigation mapping", () => {
  it.each([
    ["/", "today"],
    ["/diagnostic", "learning"],
    ["/learning/runs/example", "learning"],
    ["/evidence", "evidence"],
    ["/readiness", "goals"],
    ["/market-research", "goals"],
    ["/experiments", "goals"],
    ["/inbox", "inbox"],
    ["/settings", "settings"],
  ])("maps %s to %s", (pathname, section) => {
    expect(getActiveSection(pathname)).toBe(section);
  });

  it.each([
    ["/", "today"],
    ["/learning", "learning"],
    ["/diagnostic", "learning"],
    ["/evidence", "evidence"],
    ["/goals", "goals"],
    ["/readiness", "goals"],
    ["/market-research", "goals"],
    ["/experiments", "goals"],
    ["/settings", null],
    ["/inbox", null],
    ["/more", null],
    ["/unknown", null],
  ])("sets the mobile section for %s to %s", (pathname, section) => {
    expect(getActiveMobileSection(pathname)).toBe(section);
  });

  it("does not treat a shared text prefix as a route segment", () => {
    expect(getActiveSection("/learning-old")).toBeNull();
  });

});
