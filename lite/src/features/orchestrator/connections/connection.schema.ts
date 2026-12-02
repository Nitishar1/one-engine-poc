/**
 * Orchestrator > Connections: credentials runbooks use to reach target machines.
 *
 * Functionality:
 * - Connection Type, Connection Name, Domain\User Name, Password, Additional Password,
 *   Key Authentication (when ticked, Key Path is required).
 * - Passwords are write-only: the backend never returns them. On edit an empty password keeps
 *   the stored one.
 */
import { z } from 'zod';
import type { BaseEntity } from '@/types/common.types';
import { requiredText } from '@/utils/validators';

export const CONNECTION_TYPES = ['Windows', 'Linux', 'Database', 'Network Device'] as const;
export type ConnectionType = (typeof CONNECTION_TYPES)[number];

export interface Connection extends BaseEntity {
  connectionType: ConnectionType;
  connectionName: string;
  /** DOMAIN\user or user. */
  userName: string;
  keyAuthentication: boolean;
  keyPath: string;
  /** Only sent to the backend; empty on update keeps the stored value. */
  password?: string;
  additionalPassword?: string;
}

/** `isEdit`: empty passwords keep the stored ones. Passwords are sent exactly as typed. */
export const makeConnectionSchema = (isEdit: boolean) =>
  z
    .object({
      connectionType: z.enum(CONNECTION_TYPES, { error: 'Connection Type is required' }),
      connectionName: requiredText('Connection Name', 100),
      userName: requiredText('Domain\\User Name', 150),
      password: z
        .string()
        .max(256, 'Password must be at most 256 characters')
        .refine((v) => isEdit || v.length > 0, 'Password is required'),
      additionalPassword: z.string().max(256, 'Password must be at most 256 characters'),
      keyAuthentication: z.boolean(),
      keyPath: z.string().trim().max(500, 'Key Path must be at most 500 characters'),
    })
    .superRefine((v, ctx) => {
      if (v.keyAuthentication && !v.keyPath)
        ctx.addIssue({ code: 'custom', path: ['keyPath'], message: 'Key Path is required' });
    });

export type ConnectionFormValues = z.infer<ReturnType<typeof makeConnectionSchema>>;
