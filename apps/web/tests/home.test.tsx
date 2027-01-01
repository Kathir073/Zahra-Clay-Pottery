import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "@/app/page";

describe("HomePage", () => {
  it("renders the storefront collection, wholesale banner, and trust section", () => {
    render(<HomePage />);

    expect(screen.getByText("Objects with soul.")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Craftsmanship,\s*at scale\./i })
    ).toBeInTheDocument();
    expect(screen.getByText("Handcrafted Pottery")).toBeInTheDocument();
  });
});
