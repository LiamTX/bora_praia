import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { HomeExperience } from "@/features/beaches/components/home-experience";

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

describe("HomeExperience", () => {
  it("alterna entre busca e recomendação pelas tabs", async () => {
    const user = userEvent.setup();
    render(<HomeExperience beaches={[]} today="2026-11-25" initialMode="search" />);

    const searchTab = screen.getByRole("tab", { name: "Buscar praia" });
    const recommendationTab = screen.getByRole("tab", { name: "Quero recomendação" });
    expect(searchTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveAttribute("id", "search-panel");

    await user.click(recommendationTab);
    expect(recommendationTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveAttribute("id", "recommendation-panel");
    expect(screen.getByText("O que você quer fazer?")).toBeInTheDocument();

    await user.click(searchTab);
    expect(searchTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveAttribute("id", "search-panel");
  });
});
