"use client";

import { Pagination, TicketUpdate } from "@/types";
import {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useContext,
  useState,
} from "react";

type CreateTicketContextType = {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  createTicketData: TicketUpdate;
  setCreateTicketData: Dispatch<SetStateAction<TicketUpdate>>;
  isEditMode: boolean;
  setIsEditMode: Dispatch<SetStateAction<boolean>>;
  searchValue: string;
  setSearchValue: Dispatch<SetStateAction<string>>;
  pagination: Pagination;
  setPagination: Dispatch<SetStateAction<Pagination>>;
};

const CreateTicketContext = createContext({} as CreateTicketContextType);

export const useCreateTicketContext = () => {
  const ctx = useContext(CreateTicketContext);

  if (!ctx) {
    throw new Error(
      "[useTicketContext] must be used within a CreateTicketProvider",
    );
  }

  return ctx;
};

export const CreateTicketProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [createTicketData, setCreateTicketData] = useState<TicketUpdate>(
    {} as TicketUpdate,
  );
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [searchValue, setSearchValue] = useState<string>("");
  const [pagination, setPagination] = useState<Pagination>({
    pageIndex: 0,
    pageSize: 10,
  });

  const value = {
    isOpen,
    setIsOpen,
    createTicketData,
    setCreateTicketData,
    isEditMode,
    setIsEditMode,
    searchValue,
    setSearchValue,
    pagination,
    setPagination,
  };

  return (
    <CreateTicketContext.Provider value={value}>
      {children}
    </CreateTicketContext.Provider>
  );
};
