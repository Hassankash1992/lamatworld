// ═══════════════════════════════════════════════════════
// LAMAT's World — Provider Factory
// Returns the active data/auth provider based on env config.
// Set NEXT_PUBLIC_DATA_PROVIDER=mock | supabase
// ═══════════════════════════════════════════════════════

import type { IAuthProvider, IDataProvider } from './interfaces';
import { MockAuthProvider, MockDataProvider } from './mock-provider';
import { SupabaseAuthProvider } from './supabase-auth-provider';
import { SupabaseDataProvider } from './supabase-data-provider';

// Use globalThis to survive Next.js HMR (Hot Module Replacement)
// Without this, module-level variables reset on every file change in dev mode
const globalAny = globalThis as any;

export function getAuthProvider(): IAuthProvider {
  if (!globalAny.__lamat_authProvider) {
    const provider = process.env.NEXT_PUBLIC_DATA_PROVIDER || 'mock';

    switch (provider) {
      case 'supabase':
        globalAny.__lamat_authProvider = new SupabaseAuthProvider();
        break;
      case 'mock':
      default:
        globalAny.__lamat_authProvider = new MockAuthProvider();
    }
  }
  return globalAny.__lamat_authProvider;
}

export function getDataProvider(): IDataProvider {
  if (!globalAny.__lamat_dataProvider) {
    const provider = process.env.NEXT_PUBLIC_DATA_PROVIDER || 'mock';

    switch (provider) {
      case 'supabase':
        globalAny.__lamat_dataProvider = new SupabaseDataProvider();
        break;
      case 'mock':
      default:
        globalAny.__lamat_dataProvider = new MockDataProvider();
    }
  }
  return globalAny.__lamat_dataProvider;
}

