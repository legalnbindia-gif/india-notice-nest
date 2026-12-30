import { describe, expect, it } from "vitest";
import { buildPublicFilterFacets } from "@/lib/public-facets";

describe("public filter facets", () => {
  it("keeps only states, categories and sources that have notices", () => {
    const facets = buildPublicFilterFacets({
      states: ["Maharashtra", "Delhi", "Karnataka"],
      categories: [
        "Lost, Misplaced & Duplicate Documents",
        "Property & Real Estate Notices",
      ],
      subcategories: [
        {
          category: "Property & Real Estate Notices",
          subcategory: "Title verification / title investigation notice",
        },
        {
          category: "Lost, Misplaced & Duplicate Documents",
          subcategory: "Lost share certificates",
        },
      ],
      sources: ["newspaper", "user"],
    });

    expect(facets.states).toEqual(["Delhi", "Karnataka", "Maharashtra"]);
    expect(facets.states).not.toContain("Lakshadweep");
    expect(facets.states).not.toContain("Andaman and Nicobar Islands");
    expect(facets.categories).toEqual([
      "Property & Real Estate Notices",
      "Lost, Misplaced & Duplicate Documents",
    ]);
    expect(facets.sources).toEqual(["user", "newspaper"]);
  });

  it("maps sub-categories to their category and keeps taxonomy order", () => {
    const facets = buildPublicFilterFacets({
      states: ["Delhi"],
      categories: ["Property & Real Estate Notices"],
      subcategories: [
        {
          category: "Property & Real Estate Notices",
          subcategory: "Other property-related notice",
        },
        {
          category: "Property & Real Estate Notices",
          subcategory: "Change of name",
        },
        {
          category: "Property & Real Estate Notices",
          subcategory: "Title verification / title investigation notice",
        },
      ],
      sources: ["user"],
    });

    expect(facets.subcategories).toEqual({
      "Property & Real Estate Notices": [
        "Title verification / title investigation notice",
        "Other property-related notice",
        "Change of name",
      ],
    });
    expect(facets.sources).toEqual(["user"]);
  });

  it("returns empty lists when there are no published notices", () => {
    expect(
      buildPublicFilterFacets({
        states: [],
        categories: [],
        subcategories: [],
        sources: [],
      }),
    ).toEqual({ states: [], categories: [], subcategories: {}, sources: [] });
  });

  it("keeps custom categories after canonical ones and drops blank values", () => {
    const facets = buildPublicFilterFacets({
      states: ["  ", "Goa", "Unknown State"],
      categories: ["Custom Category", "Property & Real Estate Notices", ""],
      subcategories: [
        { category: "Custom Category", subcategory: "Special filing" },
        { category: "Custom Category", subcategory: "Another filing" },
        { category: "Custom Category", subcategory: "  " },
      ],
      sources: ["newspaper", "other"],
    });

    expect(facets.states).toEqual(["Goa", "Unknown State"]);
    expect(facets.categories).toEqual(["Property & Real Estate Notices", "Custom Category"]);
    expect(facets.subcategories).toEqual({
      "Custom Category": ["Another filing", "Special filing"],
    });
    expect(facets.sources).toEqual(["newspaper", "other"]);
  });
});
