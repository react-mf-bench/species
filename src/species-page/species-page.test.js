import React from "react";
import { render, screen } from "@testing-library/react";
import { of } from "rxjs";
import { fetchWithCache } from "@react-mf/api";
import SpeciesPage from "./species-page.component.js";

jest.mock("@react-mf/api");
jest.mock("@react-mf/styleguide");

describe("SpeciesPage", () => {
  it("renders the initial species list", async () => {
    fetchWithCache.mockReturnValue(
      of({
        results: [
          {
            id: "3",
            name: "Wookiee",
            classification: "mammal",
            language: "Shyriiwook",
            average_lifespan: "400",
          },
        ],
        next: false,
      })
    );
    render(<SpeciesPage />);
    expect(await screen.findByText("Wookiee")).toBeInTheDocument();
  });
});
