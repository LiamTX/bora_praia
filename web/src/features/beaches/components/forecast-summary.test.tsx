import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ForecastSummary } from "@/features/beaches/components/forecast-summary";
import { forecastDayFixture } from "@/test/fixtures";

describe("ForecastSummary", () => {
  it("usa os dias do endpoint agregado e mantém falhas parciais", () => {
    render(
      <ForecastSummary
        forecasts={[
          { date: "2026-11-25", forecast: forecastDayFixture },
          { date: "2026-11-26", forecast: null },
        ]}
        slug="canasvieiras"
        objective="relaxar"
        today="2026-11-24"
      />,
    );
    expect(screen.getAllByText("Previsão para o dia inteiro")).toHaveLength(1);
    expect(screen.getByText("12 km/h")).toBeInTheDocument();
    expect(screen.getByText(/nasce 05:11 e se põe 18:50/)).toBeInTheDocument();
    expect(screen.getByText(/Prévia indisponível/)).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });
});
