/**
 * utils/cn.ts
 *
 * Class name utility combining clsx with Tailwind-friendly merging.
 * Equivalent to the popular cn() helper from shadcn/ui.
 */

import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]): string {
  return clsx(...inputs);
}
