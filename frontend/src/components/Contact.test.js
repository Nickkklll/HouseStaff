import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import Contact from "./Contact";

describe("Contact map mode", () => {
  test("switches between map and satellite display", () => {
    render(<Contact />);

    const map = screen.getByTitle("Карта проезда к House Staff");
    const mapButton = screen.getByRole("button", { name: "Карта" });
    const satelliteButton = screen.getByRole("button", { name: "Спутник" });

    expect(map.getAttribute("src")).toContain("&t=m&");

    fireEvent.click(satelliteButton);

    expect(map.getAttribute("src")).toContain("&t=k&");
    expect(satelliteButton.getAttribute("aria-pressed")).toBe("true");
    expect(mapButton.getAttribute("aria-pressed")).toBe("false");
  });
});
