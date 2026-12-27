import { useState, useEffect, useRef } from "react";
import CardBank from "../components/CardBank";
import CardNew from "../components/CardNew";
import Navbar from "../components/Navbar";
import useUser from "../hook/useUser";
import { LucideX, Star } from "lucide-react";
import { createAccount, ExistAccountInDataBase, getPrimaryAccountNumber, removeAccountForOwner, setPrimaryAccountNumber, updateAccount } from "../firebase/database";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/database";
import { Chips } from "primereact/chips";
import { ProgressSpinner } from "primereact/progressspinner";
import { ColorPicker } from "primereact/colorpicker";
import { InputText } from 'primereact/inputtext';
import { Toast } from "primereact/toast";
import { InputNumber } from "primereact/inputnumber";
import { Dropdown } from "primereact/dropdown";
import { Dialog } from "primereact/dialog";
import Header from "../components/Header";
import { useParams } from "react-router";
import { currencyOptions, getCurrencyLocale } from "../utils/currency";
import { AccountRemovalError } from "../utils/accountRemoval";




export default function Accounts(){
    const currentUser = useUser();

    const {newCard} = useParams()

    const toast = useRef(null);
    const [showForm, setShowForm ] = useState(false);
    const [numberAccount, setNumberAccount] = useState(Math.floor(Math.random() * 10000000000000000));
    const [cards, setCards] = useState();
    const [owners, setOwners] = useState([]);
    const [colorRGB, setColorRGB] = useState({ r: 145, g: 110, b: 0 });
    const [colorCard, setColorCard] = useState("145,110,0");
    const [descriptionCard, setDescriptionCard] = useState(null);
    const [target, setTarget] = useState(1000);
    const [accountCurrency, setAccountCurrency] = useState("EUR");
    const [accountToRemove, setAccountToRemove] = useState(null);
    const [removing, setRemoving] = useState(false);
    const [editingAccount, setEditingAccount] = useState(null);
    const [primaryNumber, setPrimaryNumber] = useState(null);
    

    useEffect(() => {
        if (!currentUser?.email) return;
        const q = query(collection(db, "ACCOUNTS"), where("owners", "array-contains", currentUser.email));
        return onSnapshot(q, (snapshot) => {
            setCards(snapshot.docs.map((accountDoc) => ({ ...accountDoc.data(), accountRef: accountDoc.ref })));
        }, (error) => {
            console.error("Error al cargar las cuentas:", error);
            toast.current?.show({ severity: "error", summary: "Error", detail: "No se pudieron cargar las cuentas.", life: 5000 });
        });
    }, [currentUser.email]);

    useEffect(() => {
        if (newCard !== undefined) setShowForm(true);
    }, [newCard]);

    useEffect(() => {
        if (!currentUser?.email) return;
        getPrimaryAccountNumber(currentUser.email)
            .then(setPrimaryNumber)
            .catch((error) => console.error("Error al cargar la cuenta principal:", error));
    }, [currentUser.email]);

    const addAccountInDataBase = async () =>{
        if (await ExistAccountInDataBase(numberAccount)) {
            console.log("Ya existe una cuenta con esta id")
            setShowForm(false)
            setNumberAccount(Math.floor(Math.random() * 10000000000000000))
            console.log(owners);
        } else {   
            console.log(owners);
            
            let updatedOwners
            if (currentUser.email && !owners.includes(currentUser.email)) {
                updatedOwners = [...owners, currentUser.email]
                setOwners(updatedOwners);
            }

            if (owners.length > 0){
                const newAccount = {}
                newAccount.number = numberAccount
                newAccount.description = descriptionCard
                newAccount.createAccount = new Date().toLocaleDateString()
                newAccount.owners = updatedOwners
                newAccount.color = colorCard
                newAccount.currency = accountCurrency
                newAccount.target = target
                newAccount.loans = []
                newAccount.movements = [{
                userPhoto: currentUser.photoURL,
                user: currentUser.displayName,
                date: new Date().toLocaleDateString(),
                description: "Apertura",
                amount: 0,
                total: 0,
            }]

                createAccount(newAccount)
                console.log("Creado con éxito", numberAccount)
                setShowForm(false)
                setNumberAccount(Math.floor(Math.random() * 10000000000000000))
                setOwners([])
            } else {
                const newAccount = {}
                newAccount.number = numberAccount
                newAccount.description = descriptionCard
                newAccount.createAccount = new Date().toLocaleDateString()
                newAccount.owners = [currentUser.email]
                newAccount.color = colorCard
                newAccount.currency = accountCurrency
                newAccount.target = target
                newAccount.loans = []
                newAccount.movements = [{
                userPhoto: currentUser.photoURL,
                user: currentUser.displayName,
                date: new Date().toLocaleDateString(),
                description: "Apertura",
                amount: 0,
                total: 0,
            }]

                createAccount(newAccount)
                console.log("Creado con éxito", numberAccount)
                setShowForm(false)
                setNumberAccount(Math.floor(Math.random() * 10000000000000000))
                setOwners([])
            }

            setOwners([])
        }
    }

    const resetForm = () => {
        setColorRGB({ r: 145, g: 110, b: 0 });
        setColorCard("145,110,0");
        setDescriptionCard(null);
        setTarget(1000);
        setAccountCurrency("EUR");
        setOwners([]);
    }

    const openCreate = () => {
        resetForm();
        setEditingAccount(null);
        setShowForm(true);
    }

    const openEdit = (card) => {
        const color = card.color || "145,110,0";
        const [r, g, b] = color.split(",").map(Number);
        setColorRGB({ r, g, b });
        setColorCard(color);
        setDescriptionCard(card.description ?? null);
        setTarget(card.target ?? 1000);
        setAccountCurrency(card.currency || "EUR");
        setOwners(card.owners.filter((owner) => owner !== currentUser.email));
        setEditingAccount(card);
        setShowForm(true);
    }

    const closePanel = () => {
        setShowForm(false);
        setEditingAccount(null);
    }

    const saveAccountChanges = async () => {
        if (!editingAccount) return;
        try {
            await updateAccount(editingAccount.accountRef, {
                description: descriptionCard,
                color: colorCard,
                currency: accountCurrency,
                target,
                owners: [currentUser.email, ...owners.filter((owner) => owner !== currentUser.email)],
            });
            closePanel();
            toast.current?.show({ severity: "success", summary: "Cuenta actualizada", life: 3000 });
        } catch (error) {
            console.error("Error al actualizar la cuenta:", error);
            toast.current?.show({ severity: "error", summary: "Error", detail: "No se pudo guardar los cambios.", life: 5000 });
        }
    }

    const changeColorCard = (e) =>{
        setColorRGB(e.value)
        setColorCard(`${e.value.r},${e.value.g},${e.value.b}`)
    }

    const markAsPrimary = async () => {
        if (!editingAccount) return;
        try {
            await setPrimaryAccountNumber(currentUser.email, editingAccount.number);
            setPrimaryNumber(editingAccount.number);
            toast.current?.show({ severity: "success", summary: "Cuenta principal actualizada", detail: `${editingAccount.description || editingAccount.number} se seleccionará por defecto`, life: 3000 });
        } catch (error) {
            console.error("Error al marcar la cuenta principal:", error);
            toast.current?.show({ severity: "error", summary: "Error", detail: "No se pudo marcar como cuenta principal", life: 3000 });
        }
    }

    const confirmRemoval = async () => {
        if (!accountToRemove || removing) return;
        setRemoving(true);
        try {
            const action = await removeAccountForOwner(accountToRemove.accountRef, currentUser.email, accountToRemove.action);
            setAccountToRemove(null);
            closePanel();
            toast.current?.show({
                severity: "success",
                summary: action === "leave" ? "Has salido de la cuenta" : "Cuenta eliminada",
                life: 4000,
            });
        } catch (error) {
            console.error("Error al eliminar o abandonar la cuenta:", error);
            toast.current?.show({
                severity: "error",
                summary: "No se pudo completar la operación",
                detail: error instanceof AccountRemovalError ? error.message : "Comprueba tu conexión y permisos e inténtalo de nuevo.",
                life: 6000,
            });
        } finally {
            setRemoving(false);
        }
    };

    const show = (value) => {
        toast.current.show({ severity: 'info', summary: 'Info', detail: `Ya se añadió a ${value}`})
    }

    const addMember = (e) =>{
        console.log(owners.length);
        
        if (e.value.length > owners.length) {
            if (owners.length === 0) {
                setOwners(e.value)
            } else {
                if (owners.includes(e.value[e.value.length - 1])){
                    show(e.value[e.value.length - 1]);
                } else {
                    console.log(e.value);
                    setOwners(e.value)
                }
            }
        } else {
            setOwners(e.value)
        }
    }

    const removalAction = editingAccount?.owners.some((owner) => owner !== currentUser.email) ? "leave" : "delete";
    const isPrimary = !!editingAccount && primaryNumber === editingAccount.number;

    return(
        <>
            <Toast ref={toast} />
            <Dialog header={accountToRemove?.action === "leave" ? "Salir de la cuenta" : "Eliminar cuenta"}
                visible={!!accountToRemove} onHide={() => { if (!removing) setAccountToRemove(null); }}
                closable={!removing} dismissableMask={!removing} className="w-[95vw] max-w-lg"
                footer={<div className="flex justify-end gap-2">
                    <button type="button" disabled={removing} onClick={() => setAccountToRemove(null)} className="rounded-md border border-gray-300 px-4 py-2">Cancelar</button>
                    <button type="button" disabled={removing} onClick={confirmRemoval} className="rounded-md bg-red-700 px-4 py-2 text-white disabled:opacity-50">
                        {removing ? "Procesando..." : accountToRemove?.action === "leave" ? "Salir de la cuenta" : "Eliminar cuenta"}
                    </button>
                </div>}>
                <p className="mb-3">Cuenta: {accountToRemove?.description || "Sin descripción"} ({String(accountToRemove?.number ?? "").slice(0, -5)}*****)</p>
                {accountToRemove?.action === "leave" ? (
                    <p>Dejarás de tener acceso a esta cuenta. Los demás titulares conservarán la cuenta, sus movimientos y préstamos.</p>
                ) : (
                    <p>Esta acción elimina permanentemente la cuenta y sus movimientos y préstamos. No se puede eliminar si tiene préstamos pendientes.</p>
                )}
            </Dialog>
            <section className="sm:grid md:flex">
                <Navbar page="CUENTAS DE AHORRO" />
                <div className="w-full mt-12 md:mt-0 md:ml-67 bg-gray-50">
                    <Header title="CUENTAS DE AHORROS"></Header>
                    <div className={cards ? "flex flex-wrap gap-7 md:mt-0 mt-[64px] py-5 sm:px-5 md:p-5 md:justify-start justify-center" : "flex justify-center items-center h-screen"}>
                        <div className={cards ? "flex flex-wrap gap-5 justify-center items-center sm:justify-start sm:items-start" : "flex justify-center items-center h-screen"}>
                              {cards ? cards.map((card) => (
                                <CardBank key={card.accountRef.id} number={card.number} description={card.description} createDate={card.createAccount} color={card.color}
                                    primary={primaryNumber === card.number} onEdit={() => openEdit(card)} editLabel={`Editar cuenta ${card.description || card.number}`} />
                              )) : <ProgressSpinner />}
                        <div hidden={cards ? false : true}>
                            <CardNew click={openCreate} value={!showForm}/>
                        </div>
                        </div>

                        
                        {/** Panel para crear una nueva tarjeta */}
                        <div className={showForm ? "animate-slide-in-right flex flex-col top-0 z-2 right-0 border fixed w-full sm:w-95 h-full bg-white border-gray-300 shadow-lg  rounded-l-xl" : "hidden"}>
                            <div className="flex justify-between items-center border-b border-gray-300 p-5">
                                <h2 className="text-nowrap text-xl h2-custom">{editingAccount ? "Editar cuenta" : "Crear nueva tarjeta"}</h2>
                                <button className="duration-500 hover:rotate-90"  onClick={newCard ? () =>window.location.replace("/accounts") : closePanel}>
                                    <LucideX />
                                </button>
                            </div>
                            <div className="px-5 flex flex-col gap-4 overflow-y-scroll h-full my-5">
                            <CardBank title={editingAccount ? "Cuenta" : "Nueva tarjeta"} color={colorCard} redirect={false} number={editingAccount ? editingAccount.number : numberAccount} description={descriptionCard} createDate={editingAccount ? editingAccount.createAccount : new Date().toLocaleDateString()}/>
                                <div className="flex border border-gray-300 min-h-14 justify-between items-center px-5 rounded-md">
                                    <p className="text-gray-600">Cambia el color de la tarjeta:</p>
                                    <ColorPicker pt={{input : {className : 'right-0'}}} format="rgb" value={colorRGB} onChange={changeColorCard} />
                                </div>
                                <InputText placeholder="Descripción" pt={{root: {className : 'w-full'}}} type="text" value={descriptionCard} onChange={(e) => setDescriptionCard(e.target.value)} />
                                <Dropdown inputId="account-currency" value={accountCurrency} onChange={(e) => setAccountCurrency(e.value)} options={currencyOptions} optionLabel="label" placeholder="Tipo de moneda" className="w-full" />
                                <InputNumber className="p-inputtext-md w-full" inputStyle={{width: '100%'}} placeholder="Objetivo" value={target} onChange={(e) => setTarget(e.target.value)} step={0.25} mode="currency" currency={accountCurrency} locale={getCurrencyLocale(accountCurrency)} min={0} />

                                <Chips 
                                pt={{
                                    token : {className : 'flex justify-between items-center rounded-md bg-gray-100 py-2 px-5'},
                                    removeTokenIcon : {color : 'red'},
                                    input : {className : 'border border-gray-300 h-13 pl-3 w-full rounded', type : 'email'}, 
                                    label : {className : 'w-full truncate'}, 
                                    container : {className : 'flex flex-col-reverse gap-3'}}} allowDuplicate="false" id="miembros" separator="," unstyled="true" placeholder="ej: email@gmail.com" value={owners} onChange={addMember} />
                            <div className="flex flex-col gap-3">
                                {/*<button onClick={() => console.log(owners)}>click</button>*/}
                                <button type="button" onClick={editingAccount ? saveAccountChanges : addAccountInDataBase} className="bg-black hover:bg-neutral-800 text-white py-4 px-8 rounded-xl">{editingAccount ? "Guardar cambios" : "Crear nueva tarjeta"}</button>
                                {editingAccount && (
                                    <button type="button" onClick={markAsPrimary} disabled={isPrimary}
                                        className="flex items-center justify-center gap-2 border border-gray-300 rounded-xl py-3 px-8 text-gray-700 hover:bg-gray-100 disabled:opacity-60 disabled:cursor-default">
                                        <Star size={18} fill={isPrimary ? "currentColor" : "none"} />
                                        {isPrimary ? "Cuenta principal" : "Marcar como cuenta principal"}
                                    </button>
                                )}
                                {editingAccount && (
                                    <button type="button" className="text-sm text-red-700 hover:underline"
                                        onClick={() => setAccountToRemove({ ...editingAccount, action: removalAction })}>
                                        {removalAction === "leave" ? "Salir de la cuenta" : "Eliminar cuenta"}
                                    </button>
                                )}
                            </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}