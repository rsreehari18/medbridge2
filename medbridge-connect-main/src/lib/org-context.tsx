import React, { createContext, useContext, useState, type ReactNode } from "react";
import { type Organization, donors as initialDonors, recipients as initialRecipients } from "./seed-data";

interface OrgState {
  organizations: Organization[];
  addOrganization: (org: Organization) => void;
  approveOrganization: (id: string) => void;
  rejectOrganization: (id: string) => void;
}

const defaultState: OrgState = {
  organizations: [],
  addOrganization: () => {},
  approveOrganization: () => {},
  rejectOrganization: () => {},
};

const OrgContext = createContext<OrgState>(defaultState);

export function OrgProvider({ children }: { children: ReactNode }) {
  const [organizations, setOrganizations] = useState<Organization[]>([
    ...initialDonors,
    ...initialRecipients,
  ]);

  const addOrganization = (org: Organization) => {
    setOrganizations((prev) => [...prev, org]);
  };

  const approveOrganization = (id: string) => {
    setOrganizations((prev) =>
      prev.map((org) => (org.id === id ? { ...org, verified: true } : org))
    );
  };

  const rejectOrganization = (id: string) => {
    setOrganizations((prev) => prev.filter((org) => org.id !== id));
  };

  return (
    <OrgContext.Provider
      value={{ organizations, addOrganization, approveOrganization, rejectOrganization }}
    >
      {children}
    </OrgContext.Provider>
  );
}

export const useOrgs = () => useContext(OrgContext);
