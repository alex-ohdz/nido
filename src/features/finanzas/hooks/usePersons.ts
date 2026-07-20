"use client";

import { useState, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useHousehold } from "@/contexts";
import { getPersons, createPerson, updatePerson, deletePerson, setDefaultPerson } from "@/features/finanzas/api/persons";
import { qk } from "@/lib/queryKeys";
import type { Person } from "@/features/finanzas/types";

interface AlertState {
  isOpen: boolean;
  title:  string;
  message: string;
  type:   "success" | "error" | "warning" | "info";
}

const INIT_ALERT: AlertState = { isOpen: false, title: "", message: "", type: "info" };

export interface UsePersonsReturn {
  loading:       boolean;
  persons:       Person[];

  editingPerson:   Person | undefined;
  openPersonModal:  (person?: Person) => void;
  closePersonModal: () => void;
  handleAddPerson:  (name: string, isDefault: boolean) => Promise<void>;
  handleEditPerson: (name: string, isDefault: boolean) => Promise<void>;
  handleDeletePerson: (personId: string) => void;
  handleSetDefault:   (personId: string) => Promise<void>;

  personConfirm: { isOpen: boolean; personId: string; personName: string };
  alertDialog:   AlertState;
  confirmDeletePerson: () => Promise<void>;
  closePersonConfirm:  () => void;
  closeAlert:          () => void;
}

export function usePersons(): UsePersonsReturn {
  const { householdId } = useHousehold();
  const queryClient = useQueryClient();

  const { data: persons = [], isPending: l1 } = useQuery({
    queryKey: qk.persons(householdId),
    queryFn:  () => getPersons().then((d) => d ?? []),
    enabled:  !!householdId,
  });

  const [editingPerson, setEditingPerson] = useState<Person | undefined>();
  const [personConfirm, setPersonConfirm] = useState({
    isOpen: false, personId: "", personName: "",
  });
  const [alertDialog, setAlertDialog] = useState<AlertState>(INIT_ALERT);

  const invalidatePersons = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: qk.persons(householdId) });
  }, [queryClient, householdId]);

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
    loading: !householdId || l1,
    persons,
    editingPerson, openPersonModal, closePersonModal,
    handleAddPerson, handleEditPerson, handleDeletePerson, handleSetDefault,
    personConfirm, alertDialog,
    confirmDeletePerson,
    closePersonConfirm, closeAlert,
  };
}
