import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function isInchiKey(query: string): boolean {
  // InChIKey format: 27 characters, uppercase letters, numbers, and hyphens
  return /^[A-Z]{14}-[A-Z]{10}-[A-Z]$/.test(query);
}

export function isLikelySmiles(query: string): boolean {
  // Common SMILES characters — not usually found in plain names
  const smilesPattern = /[=#@+\[\]\(\)\\\/]/;

  // SMILES are often under 100 characters and use specific symbols
  return smilesPattern.test(query) && query.length < 100;
}

export function isName(query: string): boolean {
  return !isInchiKey(query) && !isLikelySmiles(query);
}

export function isPubChemCID(query: string): boolean {
  // PubChem CID format: numeric string
  return /^\d+$/.test(query);
}
