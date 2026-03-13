import { supabase } from '../supabase/client';
import type { IAuthProvider } from './interfaces';
import type { User, LoginCredentials, ApiResponse, AuthSession } from '@/types';

export class SupabaseAuthProvider implements IAuthProvider {
  async login(credentials: LoginCredentials): Promise<ApiResponse<AuthSession>> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) {
      return { data: null, error: error.message, success: false };
    }

    if (!data.user) {
      return { data: null, error: 'User not found', success: false };
    }

    // Fetch profile data
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (!profile) {
      return { data: null, error: 'Profile not found', success: false };
    }

    const session: AuthSession = {
      user: profile as User,
      token: data.session?.access_token || '',
      expires_at: new Date(data.session?.expires_at || 0).toISOString(),
    };

    return { data: session, error: null, success: true };
  }

  async logout(): Promise<ApiResponse<null>> {
    const { error } = await supabase.auth.signOut();
    if (error) {
      return { data: null, error: error.message, success: false };
    }
    return { data: null, error: null, success: true };
  }

  async getSession(): Promise<AuthSession | null> {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session || !session.user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (!profile) return null;

    return {
      user: profile as User,
      token: session.access_token,
      expires_at: new Date(session.expires_at || 0).toISOString(),
    };
  }

  async getCurrentUser(): Promise<User | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    return profile as User | null;
  }
}
