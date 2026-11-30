import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("expõe carregamento e impede uma segunda ação", () => {
    render(<Button loading>Comparar</Button>);
    expect(screen.getByRole("button", { name: "Comparar" })).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Comparar" })).toBeDisabled();
  });

  it("mantém o estado desabilitado acessível", () => {
    render(<Button disabled>Buscar</Button>);
    expect(screen.getByRole("button", { name: "Buscar" })).toBeDisabled();
  });
});
