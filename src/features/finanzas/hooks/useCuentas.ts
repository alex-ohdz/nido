"use client";

import { useState, useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useHousehold } from "@/contexts";
import { getAccounts, createAccount, updateAccount, deleteAccount } from "@/features/finanzas/api/accounts";
import { getPersons, createPerson, updatePerson, deletePerson, setDefaultPerson } from "@/features/finanzas/api/persons";
import { qk } from "@/lib/queryKeys";
import type { Account, Person } from "@/features/finanzas/types";

interface AlertState {
  isOpen: boolean;
  title:  string;
  message: string;
  type:   "success" | "error" | "warning" | "info";
}

const INIT_ALERT: AlertState = { isOpen: false, title: "", message: "", type: "info" };

type AccountInput = Omit<Account, "id" | "created_at" | "updated_at" | "user_id" | "household_id">;

export interface UseCuentasReturn {
  loading:       boolean;
  personLoading: boolean;
  accounts:      Account[];
  persons:       Person[];
  totalBalance:  number;
  activeCount:   number;

  editingAccount:   Account | undefined;
  openAccountModal:  (account?: Account) => void;
  closeAccountModal: () => void;
  handleAddAccount:  (data: AccountInput) => Promise<void>;
  handleEditAccount: (data: AccountInput) => Promise<void>;
  handleDeleteAccount: (accountId: string) => void;

  editingPerson:   Person | undefined;
  openPersonModal:  (person?: Person) => void;
  closePersonModal: () => void;
  handleAddPerson:  (name: string, isDefault: boolean) => Promise<void>;
  handleEditPerson: (name: string, isDefault: boolean) => Promise<void>;
  handleDeletePerson: (personId: string) => void;
  handleSetDefault:   (personId: string) => Promise<void>;

  accountConfirm: { isOpen: boolean; accountId: string; accountName: string; accountBalance: number };
  personConfirm:  { isOpen: boolean; personId: string; personName: string };
  alertDialog:    AlertState;
  confirmDeleteAccount: () => Promise<void>;
  confirmDeletePerson:  () => Promise<void>;
  closeAccountConfirm:  () => void;
  closePersonConfirm:   () => void;
  closeAlert:           () => void;
}

export function useCuentas(): UseCuentasReturn {
  const { householdId } = useHousehold();
  const queryClient = useQueryClient();

  const { data: accounts = [], isPending: l1 } = useQuery({
    queryKey: qk.accounts(householdId),
    queryFn:  () => getAccounts().then((d) => d ?? []),
    enabled:  !!householdId,
  });

  const { data: persons = [], isPending: l2 } = useQuery({
    queryKey: qk.persons(householdId),
    queryFn:  () => getPersons().then((d) => d ?? []),
    enabled:  !!householdId,
  });

  const [editingAccount, setEditingAccount] = useState<Account | undefined>();
  const [editingPerson,  setEditingPerson]  = useState<Person | undefined>();

  const [accountConfirm, setAccountConfirm] = useState({
    isOpen: false, accountId: "", accountName: "", accountBalance: 0,
  });
  const [personConfirm, setPersonConfirm] = useState({
    isOpen: false, personId: "", personName: "",
  });
  const [alertDialog, setAlertDialog] = useState<AlertState>(INIT_ALERT);

  const totalBalance = useMemo(() => accounts.reduce((s, a) => s + a.current_balance, 0), [accounts]);
  const activeCount  = useMemo(() => accounts.filter((a) => a.status === "active").length, [accounts]);

  const invalidateAccounts = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: qk.accounts(householdId) });
    void queryClient.invalidateQueries({ queryKey: qk.accountsActive(householdId) });
  }, [queryClient, householdId]);

  const invalidatePersons = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: qk.persons(householdId) });
  }, [queryClient, householdId]);

  const openAccountModal  = useCallback((account?: Account) => { setEditingAccount(account); }, []);
  const closeAccountModal = useCallback(() => { setEditingAccount(undefined); }, []);

  const handleAddAccount = useCallback(async (data: AccountInput) => {
    if (!householdId) return;
    await createAccount(householdId, data);
    invalidateAccounts();
  }, [householdId, invalidateAccounts]);

  const handleEditAccount = useCallback(async (data: AccountInput) => {
    if (!editingAccount || !householdId) return;
    await updateAccount(editingAccount.id, data);
    invalidateAccounts();
  }, [editingAccount, householdId, invalidateAccounts]);

  const handleDeleteAccount = useCallback((accountId: string) => {
    const account = accounts.find((a) => a.id === accountId);
    if (!account) return;
    setAccountConfirm({ isOpen: true, accountId, accountName: account.name, accountBalance: account.current_balance });
  }, [accounts]);

  const confirmDeleteAccount = useCallback(async () => {
    try {
      await deleteAccount(accountConfirm.accountId);
      invalidateAccounts();
      setAlertDialog({ isOpen: true, title: "Cuenta eliminada", message: "La cuenta ha sido eliminada correctamente.", type: "success" });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "";
      setAlertDialog({
        isOpen: true, title: "Error al eliminar",
        message: msg.includes("foreign key") || msg.includes("violates")
          ? "No se puede eliminar esta cuenta porque tiene transacciones asociadas."
          : "Ocurrió un error al eliminar la cuenta. Intenta de nuevo.",
        type: "error",
      });
    }
  }, [accountConfirm.accountId, invalidateAccounts]);

  const closeAccountConfirm = useCallback(() => setAccountConfirm({ isOpen: false, accountId: "", accountName: "", accountBalance: 0 }), []);

  const openPersonModal  = useCallback((person?: Person) => { setEditingPerson(person); }, []);
  const closePersonModal = useCallback(() => { setEditingPerson(undefined); }, []);

  const handleAddPerson = useCallback(async (name: string, isDefault: boolean) => {
    if (!householdId) return;
    const newPerson = await createPerson(householdId, { name, is_default: false });
    if (isDefault && newPerson?.id) await setDefaultPerson(newPerson.id);
    invalidatePersons();
  }, [householdId, invalidatePersons]);

  const handleEditPerson = useCallback(async (name: string, isDefault: boolean) => {
    if (!editingPerson || !householdId) return;
    await updatePerson(editingPerson.id, { name });
    if (isDefault) {
      await setDefaultPerson(editingPerson.id);
    } else {
      await updatePerson(editingPerson.id, { is_default: false });
    }
    invalidatePersons();
  }, [editingPerson, householdId, invalidatePersons]);

  const handleDeletePerson = useCallback((personId: string) => {
    const person = persons.find((p) => p.id === personId);
    if (!person) return;
    setPersonConfirm({ isOpen: true, personId, personName: person.name });
  }, [persons]);

  const confirmDeletePerson = useCallback(async () => {
    try {
      await deletePerson(personConfirm.personId);
      invalidatePersons();
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "";
      setAlertDialog({
        isOpen: true, title: "Error al eliminar",
        message: msg.includes("saldo libre")
          ? msg
          : "No se puede eliminar esta persona porque tiene transacciones asociadas.",
        type: "error",
      });
    }
  }, [personConfirm.personId, invalidatePersons]);

  const closePersonConfirm = useCallback(() => setPersonConfirm({ isOpen: false, personId: "", personName: "" }), []);

  const handleSetDefault = useCallback(async (personId: string) => {
    await setDefaultPerson(personId);
    invalidatePersons();
  }, [invalidatePersons]);

  const closeAlert = useCallback(() => setAlertDialog(INIT_ALERT), []);

  return {
    loading: !householdId || l1, personLoading: !householdId || l2,
    accounts, persons, totalBalance, activeCount,
    editingAccount, openAccountModal, closeAccountModal,
    handleAddAccount, handleEditAccount, handleDeleteAccount,
    editingPerson, openPersonModal, closePersonModal,
    handleAddPerson, handleEditPerson, handleDeletePerson, handleSetDefault,
    accountConfirm, personConfirm, alertDialog,
    confirmDeleteAccount, confirmDeletePerson,
    closeAccountConfirm, closePersonConfirm, closeAlert,
  };
}
