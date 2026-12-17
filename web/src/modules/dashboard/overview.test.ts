import { describe, expect, it } from "vitest";
import { overviewSummaries } from "./overview";

const summariesFor = (roles: string[], permissions: string[]) =>
  overviewSummaries({ roles, permissions }).map(summary => summary.key);

describe("dashboard analytics access", () => {
  it("uses the teacher's own assignments and scoped student list", () => {
    expect(summariesFor(["TEACHER"], ["students:read"])).toEqual(["teaching", "section-students"]);
  });

  it("shows school-wide figures only for the corresponding permissions", () => {
    expect(summariesFor(["ADMIN"], [])).toEqual([]);
    expect(summariesFor(["CUSTOM"], ["students:read-all", "staff:read"])).toEqual(["school-students", "staff"]);
    expect(summariesFor(["ACCOUNTANT"], ["fees:read"])).toEqual([]);
  });

  it("combines family and finance access on a multi-role account", () => {
    expect(summariesFor(["PARENT", "ACCOUNTANT"], ["portal:access", "fees:reports"]))
      .toEqual(["collections", "family"]);
    expect(summariesFor(["PARENT"], ["portal:access"])).toEqual(["family"]);
  });
});
