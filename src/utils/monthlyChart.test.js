import { strict as assert } from "node:assert";
import { test } from "node:test";
import { filterMovementsByMonthRange, getDefaultMonthRange, getMonthOptions, getMonthlyData, getMonthsInRange, getMovementDate, getRecentMonths } from "./monthlyChart.js";

test("el rango de meses incluye los intermedios y filtra movimientos fuera de él", () => {
    assert.deepEqual(getMonthsInRange("2025-11", "2026-02"), ["2025-11", "2025-12", "2026-01", "2026-02"]);
    assert.deepEqual(getMonthsInRange("2026-02", "2025-11"), []);
    const movements = [
        { date: "10/10/2025", amount: 1 },
        { date: "10/11/2025", amount: 2 },
        { date: "10/2/2026", amount: 3 },
        { date: "10/3/2026", amount: 4 },
    ];
    assert.deepEqual(filterMovementsByMonthRange(movements, "2025-11", "2026-02").map((movement) => movement.amount), [2, 3]);
});

test("el rango por defecto va del primer movimiento al mes actual o al último movimiento si es posterior", () => {
    const now = new Date(2026, 1, 15);
    assert.deepEqual(getDefaultMonthRange([], now), { startKey: "2026-02", endKey: "2026-02" });
    assert.deepEqual(getDefaultMonthRange([{ date: "1/9/2024" }, { date: "1/1/2025" }], now), { startKey: "2024-09", endKey: "2026-02" });
    assert.deepEqual(getDefaultMonthRange([{ date: "1/4/2026" }], now), { startKey: "2026-04", endKey: "2026-04" });
});

test("los meses recientes incluyen el año y cruzan diciembre", () => {
    assert.deepEqual(getRecentMonths(new Date(2026, 1, 15)), [
        "2025-09", "2025-10", "2025-11", "2025-12", "2026-01", "2026-02",
    ]);
});

test("las opciones incluyen meses históricos con movimientos y omiten fechas inválidas", () => {
    const movements = [
        { date: "15/1/2024" },
        { timestamp: "invalid", date: "20/12/2025" },
        { date: "31/2/2024" },
        { date: "" },
    ];
    const options = getMonthOptions(movements, new Date(2026, 1, 15));
    assert.deepEqual(options.map((option) => option.value), [
        "2024-01", "2025-09", "2025-10", "2025-11", "2025-12", "2026-01", "2026-02",
    ]);
    assert.equal(options[0].label, "Ene 2024");
    assert.ok(Number.isNaN(getMovementDate({ date: "31/2/2024" }).getTime()));
    assert.ok(getMonthOptions([], new Date(2026, 2, 1), ["2025-09"]).some((option) => option.value === "2025-09"));
});

test("el gráfico agrupa solo los meses elegidos, con importes finitos", () => {
    const movements = [
        { date: "10/1/2024", description: "Ingresar", amount: "150.5" },
        { date: "11/1/2024", description: "Retirar", amount: -20 },
        { date: "12/1/2024", description: "Prestamo", amount: -30 },
        { date: "13/1/2024", description: "Ingresar", amount: Infinity },
        { date: "14/1/2025", description: "Ingresar", amount: 500 },
    ];
    assert.deepEqual(getMonthlyData(movements, ["2025-02", "2024-01"]), [
        { name: "Ene 2024", Ingresos: 150.5, Retiros: 50, Prestamos: 30, Beneficios: 20 },
        { name: "Feb 2025", Ingresos: 0, Retiros: 0, Prestamos: 0, Beneficios: 0 },
    ]);
    assert.deepEqual(getMonthlyData(movements, []), []); 
});
