import { supabase } from '@/services/supabase';

export async function signIn(
  email: string,
  password: string,
) {
  const { error } =
    await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

  if (error) {
    throw error;
  }
}

export async function signUp(
  email: string,
  password: string,
) {
  const { error } =
    await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

  if (error) {
    throw error;
  }
}

export async function signOut() {
  const { error } =
    await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}