import { useRef, useState } from "react";
import { Dialog } from "primereact/dialog";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Pencil, Target, Trash2 } from "lucide-react";
import { setAccountGoals } from "../firebase/database.jsx";
import { goalProgress } from "../utils/goals.js";
import { formatCurrency, getCurrencyLocale } from "../utils/currency.js";

export default function GoalsPanel({ accountDocId, goals = [], balance, currency = "EUR", hidden, onGoalsChange }) {
    const toast = useRef(null);
    const [showDialog, setShowDialog] = useState(false);
    const [editingGoal, setEditingGoal] = useState(null);
    const [name, setName] = useState("");
    const [target, setTarget] = useState(null);

    const current = Number(balance) || 0;

    const openCreate = () => {
        setEditingGoal(null);
        setName("");
        setTarget(null);
        setShowDialog(true);
    };

    const openEdit = (goal) => {
        setEditingGoal(goal);
        setName(goal.name);
        setTarget(goal.target);
        setShowDialog(true);
    };

    const persistGoals = async (updatedGoals, successMessage) => {
        try {
            await setAccountGoals(accountDocId, updatedGoals);
            onGoalsChange(updatedGoals);
            toast.current?.show({ severity: "success", summary: successMessage, life: 3000 });
            return true;
        } catch (error) {
            console.error("Error al guardar los objetivos:", error);
            toast.current?.show({ severity: "error", summary: "Error", detail: "No se pudo guardar el objetivo", life: 3000 });
            return false;
        }
    };

    const saveGoal = async () => {
        const value = Number(target);
        if (!name.trim() || !(value > 0)) {
            toast.current?.show({ severity: "warn", summary: "Datos incompletos", detail: "Indica un nombre y una cantidad mayor que 0", life: 3000 });
            return;
        }

        const updatedGoals = editingGoal
            ? goals.map((goal) => goal.id === editingGoal.id ? { ...goal, name: name.trim(), target: value } : goal)
            : [...goals, { id: crypto.randomUUID(), name: name.trim(), target: value, createdAt: new Date().toISOString() }];

        const saved = await persistGoals(updatedGoals, editingGoal ? "Objetivo actualizado" : "Objetivo creado");
        if (saved) setShowDialog(false);
    };

    const deleteGoal = (goal) => {
        confirmDialog({
            message: `¿Seguro que quieres eliminar el objetivo "${goal.name}"?`,
            header: "Eliminar objetivo",
            icon: "pi pi-exclamation-triangle",
            acceptLabel: "Eliminar",
            rejectLabel: "Cancelar",
            acceptClassName: "p-button-danger",
            accept: () => persistGoals(goals.filter((item) => item.id !== goal.id), "Objetivo eliminado"),
        });
    };

    return (
        <section hidden={hidden} className="m-2 mt-2 bg-white border border-gray-200 rounded-md p-4 flex flex-col gap-3">
            <Toast ref={toast} />
            <ConfirmDialog position="top" />
            <div className="flex justify-between items-center gap-2">
                <p className="font-semibold text-2xl">Objetivos</p>
                <button type="button" onClick={openCreate} className="flex items-center gap-1 bg-gray-500 text-white rounded-md px-3 py-1">
                    <Target size={18} /> Nuevo objetivo
                </button>
            </div>
            {goals.length > 0 ? goals.map((goal) => {
                const progress = goalProgress(current, goal.target);
                return (
                    <div key={goal.id} className="flex flex-col gap-1">
                        <div className="flex justify-between items-center gap-2">
                            <p className="font-semibold">{goal.name}</p>
                            <div className="flex items-center gap-2">
                                <p>{Math.round(progress)}%</p>
                                <button type="button" aria-label={`Editar objetivo ${goal.name}`} onClick={() => openEdit(goal)} className="p-1 text-gray-700 hover:text-black">
                                    <Pencil size={16} />
                                </button>
                                <button type="button" aria-label={`Eliminar objetivo ${goal.name}`} onClick={() => deleteGoal(goal)} className="p-1 text-red-700 hover:text-red-900">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-green-600" style={{ width: `${progress}%` }}></div>
                        </div>
                        <p className="text-sm text-gray-500">{formatCurrency(current, currency)} de {formatCurrency(goal.target, currency)}</p>
                    </div>
                );
            }) : <p className="text-gray-500">No hay objetivos todavía.</p>}

            <Dialog header={editingGoal ? "Editar objetivo" : "Nuevo objetivo"} visible={showDialog} onHide={() => setShowDialog(false)} className="w-[95vw] max-w-md">
                <div className="flex flex-col gap-3">
                    <InputText placeholder="Nombre del objetivo" value={name} onChange={(e) => setName(e.target.value)} />
                    <InputNumber placeholder="Cantidad objetivo" value={target} onValueChange={(e) => setTarget(e.value)} mode="currency" currency={currency} locale={getCurrencyLocale(currency)} min={0} className="w-full" inputStyle={{ width: "100%" }} />
                    <button type="button" onClick={saveGoal} className="bg-black text-white py-3 px-6 rounded-xl">{editingGoal ? "Guardar cambios" : "Crear objetivo"}</button>
                </div>
            </Dialog>
        </section>
    );
}
