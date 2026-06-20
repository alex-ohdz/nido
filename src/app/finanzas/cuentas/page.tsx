"use client";

import { useCallback } from "react";
import { Icon, ConfirmDialog, AlertDialog } from "@/components/ui";
import { iconsMap, fmtEURFull } from "@/lib";
import { AccountsTable, AddAccountModal, MembersPanel } from "@/features/finanzas/components";
import { AddPersonModal } from "@/features/finanzas/components/persons/AddPersonModal";
import { useCuentas } from "@/features/finanzas/hooks/useCuentas";
import { useHousehold } from "@/contexts";
import { useModalRoute } from "@/lib/useModalRoute";
import type { Account, Person } from "@/features/finanzas/types";

type AccountInput = Parameters<ReturnType<typeof useCuentas>["handleAddAccount"]>[0];

export default function FinanzasCuentasPage() {
  const { role } = useHousehold();
  const {
    loading, personLoading, accounts, persons, totalBalance, activeCount,
    editingAccount, openAccountModal, closeAccountModal,
    handleAddAccount, handleEditAccount, handleDeleteAccount,
    editingPerson, openPersonModal, closePersonModal,
    handleAddPerson, handleEditPerson, handleDeletePerson, handleSetDefault,
    accountConfirm, personConfirm, alertDialog,
    confirmDeleteAccount, confirmDeletePerson,
    closeAccountConfirm, closePersonConfirm, closeAlert,
  } = useCuentas();

  const accountRoute = useModalRoute("nueva-cuenta");
  const personRoute  = useModalRoute("nueva-persona");

  const openAccount = useCallback((acct?: Account) => {
    openAccountModal(acct);
    accountRoute.open(acct ? { id: acct.id } : undefined);
  }, [openAccountModal, accountRoute]);

  const closeAccount = useCallback(() => {
    closeAccountModal();
    accountRoute.close();
  }, [closeAccountModal, accountRoute]);

  const onAccountSubmit = useCallback(async (data: AccountInput) => {
    await (editingAccount ? handleEditAccount(data) : handleAddAccount(data));
    closeAccount();
  }, [editingAccount, handleEditAccount, handleAddAccount, closeAccount]);

  const openPerson = useCallback((person?: Person) => {
    openPersonModal(person);
    personRoute.open(person ? { id: person.id } : undefined);
  }, [openPersonModal, personRoute]);

  const closePerson = useCallback(() => {
    closePersonModal();
    personRoute.close();
  }, [closePersonModal, personRoute]);

  const onPersonSubmit = useCallback(async (name: string, isDefault: boolean) => {
    await (editingPerson ? handleEditPerson(name, isDefault) : handleAddPerson(name, isDefault));
    closePerson();
  }, [editingPerson, handleEditPerson, handleAddPerson, closePerson]);

  return (
    <div className="space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Cuentas</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Gestión de cuentas y personas</p>
        </div>
        <button
          onClick={() => openAccount()}
          className="flex items-center gap-2 px-4 py-2 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-lg transition-colors duration-150"
        >
          <Icon name={iconsMap.add} size={14} />
          Nueva cuenta
        </button>
      </div>

      {/* Two-column grid */}
      <div className="grid grid-cols-5 gap-5 items-start">

        {/* ── Left: cuentas (3/5) ─────────────────────────────────────── */}
        <div className="col-span-3 space-y-4">

          <div className="grid grid-cols-2 gap-px bg-zinc-800/40 rounded-xl overflow-hidden">
            <div className="bg-zinc-900 px-5 py-4">
              <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Saldo total</p>
              <p className="text-2xl font-bold font-mono text-zinc-100 tabular-nums">{fmtEURFull(totalBalance)}</p>
              <p className="text-[10px] text-zinc-600 mt-1">Suma de todas las cuentas</p>
            </div>
            <div className="bg-zinc-900 px-5 py-4">
              <p className="text-[10px] font-medium tracking-widest uppercase text-zinc-600 mb-1">Cuentas activas</p>
              <p className="text-2xl font-bold font-mono text-lime-400 tabular-nums">{activeCount}</p>
              <p className="text-[10px] text-zinc-600 mt-1">De {accounts.length} en total</p>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-800/60">
              <p className="text-xs font-semibold text-zinc-100">Lista de cuentas</p>
              <p className="text-[10px] text-zinc-500 mt-0.5">Todas tus cuentas y sus saldos actuales</p>
            </div>
            {loading ? (
              <div className="space-y-px">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-14 bg-zinc-800/30 animate-pulse" />
                ))}
              </div>
            ) : accounts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14 gap-2">
                <p className="text-xs text-zinc-500">No tienes cuentas todavía.</p>
                <button onClick={() => openAccount()} className="text-xs text-lime-400 hover:text-lime-300 transition-colors">
                  Crear primera cuenta →
                </button>
              </div>
            ) : (
              <AccountsTable accounts={accounts} onEdit={openAccount} onDelete={handleDeleteAccount} />
            )}
          </div>
        </div>

        {/* ── Right: personas + miembros del hogar (2/5) ──────────────── */}
        <div className="col-span-2 space-y-4">
          <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-800/60 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-zinc-100">Personas del hogar</p>
                <p className="text-[10px] text-zinc-500 mt-0.5">
                  {persons.length > 0 ? `${persons.length} miembro${persons.length !== 1 ? "s" : ""}` : "Sin miembros"}
                </p>
              </div>
              <button
                onClick={() => openPerson()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium rounded-lg transition-colors"
              >
                <Icon name={iconsMap.add} size={12} />
                Añadir
              </button>
            </div>

            {personLoading ? (
              <div className="space-y-px p-1">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="h-12 bg-zinc-800/30 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : persons.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-2">
                <p className="text-xs text-zinc-500">Sin personas todavía.</p>
                <button onClick={() => openPerson()} className="text-xs text-lime-400 hover:text-lime-300 transition-colors">
                  Añadir primera persona →
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-zinc-800/40">
                {persons.map((person) => (
                  <li key={person.id} className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-800/20 transition-colors">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                      person.is_default ? "bg-lime-400/15 text-lime-400" : "bg-zinc-800 text-zinc-400"
                    }`}>
                      {person.name[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-zinc-200 truncate">{person.name}</p>
                      {person.is_default && (
                        <p className="text-[10px] text-lime-400/70 mt-0.5 leading-none">predeterminado</p>
                      )}
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      {!person.is_default && (
                        <button
                          onClick={() => handleSetDefault(person.id)}
                          className="p-1.5 hover:bg-lime-400/10 rounded-lg transition-colors"
                          title="Marcar como predeterminado"
                        >
                          <Icon name="lucide:star" size={13} className="text-zinc-600 hover:text-lime-400" />
                        </button>
                      )}
                      <button
                        onClick={() => openPerson(person)}
                        className="p-1.5 hover:bg-zinc-700/60 rounded-lg transition-colors"
                      >
                        <Icon name={iconsMap.edit} size={13} className="text-zinc-500 hover:text-zinc-300" />
                      </button>
                      <button
                        onClick={() => handleDeletePerson(person.id)}
                        className="p-1.5 hover:bg-red-400/10 rounded-lg transition-colors"
                      >
                        <Icon name={iconsMap.delete} size={13} className="text-zinc-500 hover:text-red-400" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {/* Members panel — owners only */}
          {role === "owner" && <MembersPanel />}
        </div>

      </div>

      {/* Modals */}
      <AddAccountModal
        isOpen={accountRoute.isOpen}
        onClose={closeAccount}
        onSubmit={onAccountSubmit}
        initialData={editingAccount}
      />
      <AddPersonModal
        isOpen={personRoute.isOpen}
        editingPerson={editingPerson}
        onClose={closePerson}
        onSubmit={onPersonSubmit}
      />

      {/* Dialogs */}
      <ConfirmDialog
        isOpen={accountConfirm.isOpen}
        onClose={closeAccountConfirm}
        onConfirm={confirmDeleteAccount}
        title="Eliminar cuenta"
        message={`Cuenta: ${accountConfirm.accountName}\nSaldo: ${fmtEURFull(accountConfirm.accountBalance)}\n\nSe eliminará junto con todas sus transacciones. Esta acción es irreversible.`}
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        type="danger"
      />
      <ConfirmDialog
        isOpen={personConfirm.isOpen}
        onClose={closePersonConfirm}
        onConfirm={confirmDeletePerson}
        title="Eliminar persona"
        message={`¿Eliminar a "${personConfirm.personName}"?\n\nSus transacciones quedarán sin asignar. Esta acción es irreversible.`}
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        type="danger"
      />
      <AlertDialog
        isOpen={alertDialog.isOpen}
        onClose={closeAlert}
        title={alertDialog.title}
        message={alertDialog.message}
        type={alertDialog.type}
      />
    </div>
  );
}
