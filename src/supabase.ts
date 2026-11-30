import { createClient } from '@supabase/supabase-js';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
if (!url || !key) console.warn('Supabase environment variables are not configured yet.');

export const supabase = createClient(url || 'https://example.supabase.co', key || 'missing-publishable-key', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: !Capacitor.isNativePlatform(),
    flowType: 'pkce'
  }
});

const nativeAuthRedirect = 'com.kathmandu.smp.shop://auth/callback';

// Receive the OAuth deep link after Google sign-in in the system browser.
if (Capacitor.isNativePlatform()) {
  CapacitorApp.addListener('appUrlOpen', async ({ url: openedUrl }) => {
    if (!openedUrl.startsWith(nativeAuthRedirect)) return;
    try {
      const callback = new URL(openedUrl);
      const code = callback.searchParams.get('code');
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) throw error;
      }
    } catch (error) {
      console.error('Could not complete Android sign-in callback:', error);
    } finally {
      await Browser.close().catch(() => undefined);
    }
  });
}

export function raise(error: any): never {
  const message = error?.message || error?.error_description || 'The request could not be completed.';
  throw { response: { data: { error: message, message } } };
}

export const auth = {
  async getUser() {
    const { data, error } = await supabase.auth.getUser();
    if (error && error.name !== 'AuthSessionMissingError') raise(error);
    const u = data.user;
    return u ? { userId: u.id, email: u.email, name: u.user_metadata?.full_name || u.user_metadata?.name || u.email } : null;
  },
  async signInWithRedirect() {
    const native = Capacitor.isNativePlatform();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: native ? nativeAuthRedirect : window.location.origin,
        skipBrowserRedirect: native,
        queryParams: { access_type: 'offline', prompt: 'select_account' }
      }
    });
    if (error) raise(error);
    if (native && data.url) {
      await Browser.open({ url: data.url, presentationStyle: 'popover' });
    } else if (data.url) {
      window.location.assign(data.url);
    }
  },
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) raise(error);
  }
};
