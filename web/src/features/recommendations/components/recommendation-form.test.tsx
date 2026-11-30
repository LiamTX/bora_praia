import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RecommendationForm } from "@/features/recommendations/components/recommendation-form";

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

describe("RecommendationForm", () => {
  it("percorre as etapas, mostra resumo e envia escolhas compartilháveis", async () => {
    const user = userEvent.setup();
    render(<RecommendationForm today="2026-11-24" />);

    await user.click(screen.getByRole("button", { name: /Surfar Encontrar ondas/ }));
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    await user.click(screen.getByRole("button", { name: /Amanhã/ }));
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    await user.click(screen.getByRole("button", { name: "Tarde" }));
    await user.click(screen.getByRole("button", { name: "Continuar" }));

    expect(screen.getByText("Revise suas escolhas")).toBeInTheDocument();
    expect(screen.getByText("Surfar")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ver recomendações" }));
    expect(router.push).toHaveBeenCalledWith(
      "/recomendacoes?objetivo=surf&data=2026-11-25&periodo=tarde",
    );
  });

  it("permite editar uma escolha a partir do resumo", async () => {
    const user = userEvent.setup();
    render(<RecommendationForm today="2026-11-24" />);
    for (let step = 0; step < 3; step += 1) {
      await user.click(screen.getByRole("button", { name: "Continuar" }));
    }
    await user.click(screen.getByRole("button", { name: "Editar objetivo" }));
    expect(screen.getByText("O que você quer fazer?")).toBeInTheDocument();
  });
});
