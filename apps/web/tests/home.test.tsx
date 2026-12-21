import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";

describe("HomePage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders ZAHRA brand name and tagline", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ status: "ok", service: "zahra-api", version: "0.1.0" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    render(<HomePage />);

    expect(screen.getByRole("heading", { name: "ZAHRA" })).toBeInTheDocument();
    expect(screen.getByText("Earth. Art. Elegance.")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/API Connected/i)).toBeInTheDocument();
    });
  });

  it("shows unreachable state when backend request fails", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("Network error"));

    render(<HomePage />);

    await waitFor(() => {
      expect(screen.getByText(/API Unreachable/i)).toBeInTheDocument();
    });
  });
});
