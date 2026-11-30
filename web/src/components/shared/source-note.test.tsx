import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SourceNote } from "@/components/shared/source-note";

describe("SourceNote", () => {
  it("informa atualização ausente e dados parciais", () => {
    render(<SourceNote sources={[]} updatedAt={null} status="partial" />);
    expect(screen.getByText("Horário de atualização não informado.")).toBeInTheDocument();
    expect(screen.getByText(/A previsão contém dados parciais/)).toBeInTheDocument();
    expect(screen.getByText("Fontes: não informadas.")).toBeInTheDocument();
  });

  it("usa o status stale entregue pela API", () => {
    render(<SourceNote sources={[]} updatedAt={null} status="stale" />);
    expect(screen.getByText(/Esta previsão está desatualizada/)).toBeInTheDocument();
  });

  it("mostra geração e validade quando fornecidas", () => {
    render(
      <SourceNote
        sources={[]}
        updatedAt={null}
        generatedAt="2026-11-24T12:00:00.000Z"
        expiresAt="2026-11-24T14:00:00.000Z"
      />,
    );
    expect(screen.getByText(/Snapshot gerado em/)).toBeInTheDocument();
    expect(screen.getByText(/Validade informada pela API/)).toBeInTheDocument();
  });
});
