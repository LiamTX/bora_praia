import { describe, expect, it } from "vitest";
import { addDays, isDateString, localDate, sanitizeDate, weekendDate } from "@/lib/date";

describe("datas locais", () => {
  it("usa o dia de São Paulo e não o dia UTC", () => {
    expect(localDate(new Date("2026-11-25T02:30:00.000Z"))).toBe("2026-11-24");
  });

  it("adiciona dias sem mudar o calendário local", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(isDateString("2026-02-29")).toBe(false);
    expect(isDateString("2028-02-29")).toBe(true);
  });

  it("limita consultas a hoje e aos próximos seis dias", () => {
    expect(sanitizeDate("2026-11-30", "2026-11-24")).toBe("2026-11-30");
    expect(sanitizeDate("2026-12-01", "2026-11-24")).toBe("2026-11-24");
    expect(sanitizeDate("2026-11-23", "2026-11-24")).toBe("2026-11-24");
    expect(sanitizeDate("ontem", "2026-11-24")).toBe("2026-11-24");
  });

  it("resolve o fim de semana sem escolher uma data passada", () => {
    expect(weekendDate("2026-11-24")).toBe("2026-11-28");
    expect(weekendDate("2026-11-28")).toBe("2026-11-28");
    expect(weekendDate("2026-11-29")).toBe("2026-11-29");
  });
});
