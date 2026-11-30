import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BeachSearch } from "@/features/beaches/components/beach-search";
import { product } from "@/config/product";
import { beachFixture } from "@/test/fixtures";
import type { Beach } from "@/types/api";

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const beaches: Beach[] = [
  beachFixture,
  { ...beachFixture, id: "jurere", slug: "jurere-tradicional", nome: "Jurerê Tradicional" },
  { ...beachFixture, id: "mole", slug: "praia-mole", nome: "Praia Mole", regiao: "Leste da ilha" },
];

describe("BeachSearch", () => {
  beforeEach(() => {
    localStorage.clear();
    router.push.mockReset();
  });

  it("mostra populares ao abrir e encontra nomes sem acentos", async () => {
    const user = userEvent.setup();
    render(<BeachSearch beaches={beaches} />);
    const input = screen.getByRole("combobox", { name: "Busque por praia, município ou região" });
    await user.click(input);
    expect(screen.getByText("Praias populares")).toBeInTheDocument();
    await user.type(input, "jurere");
    expect(screen.getByRole("option", { name: /Jurerê Tradicional/ })).toBeInTheDocument();
  });

  it("navega com teclado e guarda a escolha nos recentes", async () => {
    const user = userEvent.setup();
    render(<BeachSearch beaches={beaches} />);
    const input = screen.getByRole("combobox", { name: "Busque por praia, município ou região" });
    await user.type(input, "jurere{enter}");
    expect(router.push).toHaveBeenCalledWith("/praias/jurere-tradicional");
    expect(JSON.parse(localStorage.getItem(product.recentStorageKey) ?? "[]")).toContain("jurere-tradicional");
  });

  it("mostra estado vazio e impede envio sem resultado", async () => {
    const user = userEvent.setup();
    render(<BeachSearch beaches={beaches} />);
    const input = screen.getByRole("combobox", { name: "Busque por praia, município ou região" });
    await user.type(input, "nao existe");
    expect(screen.getByText("Nenhuma praia encontrada")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Buscar" })[0]).toBeDisabled();
  });

  it("recolhe o dropdown desktop ao clicar fora da busca", async () => {
    const user = userEvent.setup();
    render(
      <>
        <BeachSearch beaches={beaches} />
        <button type="button">Conteúdo externo</button>
      </>,
    );
    const input = screen.getByRole("combobox", { name: "Busque por praia, município ou região" });
    await user.click(input);
    expect(screen.getByRole("listbox", { name: "Resultados da busca" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Conteúdo externo" }));
    expect(screen.queryByRole("listbox", { name: "Resultados da busca" })).not.toBeInTheDocument();
    expect(input).toHaveAttribute("aria-expanded", "false");
  });

  it("oferece fechamento acessível na busca mobile em tela cheia", async () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    const user = userEvent.setup();
    render(<BeachSearch beaches={beaches} />);
    await user.click(screen.getByRole("combobox", { name: "Busque por praia, município ou região" }));
    const dialog = screen.getByRole("dialog", { name: "Buscar praias" });
    await waitFor(() => expect(dialog).toHaveAttribute("open"));
    await user.click(screen.getByRole("button", { name: "Fechar busca" }));
    await waitFor(() => expect(dialog).not.toHaveAttribute("open"));
  });
});
