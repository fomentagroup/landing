'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import type { BrandColour } from './card-face';

/** The name typed into the card maker travels down to the reservation form. */
interface Draft {
  name: string;
  setName: (name: string) => void;
  colour: BrandColour;
  setColour: (colour: BrandColour) => void;
  touched: boolean;
}

const DraftContext = createContext<Draft | null>(null);

export function DraftProvider({
  initialName,
  children,
}: {
  initialName: string;
  children: ReactNode;
}) {
  const [name, setNameState] = useState(initialName);
  const [colour, setColour] = useState<BrandColour>('jade');
  const [touched, setTouched] = useState(false);
  function setName(value: string) {
    setNameState(value);
    setTouched(true);
  }
  return (
    <DraftContext.Provider value={{ name, setName, colour, setColour, touched }}>
      {children}
    </DraftContext.Provider>
  );
}

export function useDraft() {
  const value = useContext(DraftContext);
  if (!value) throw new Error('useDraft needs a DraftProvider');
  return value;
}
