import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  browserLocalPersistence,
  browserSessionPersistence,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  setPersistence,
  updateEmail,
  updateProfile as updateFirebaseProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/firebase/config';
import type { User, RegistrationData } from '@/types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, rememberMe: boolean) => Promise<{ success: boolean; error?: string; role?: User['role'] }>;
  register: (data: RegistrationData) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  resendVerificationEmail: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getAuthError(error: unknown): string {
  const code = (error as { code?: string }).code;
  const messages: Record<string, string> = {
    'auth/email-already-in-use': 'An account already exists for this email.',
    'auth/invalid-credential': 'Invalid email or password.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/user-disabled': 'This account has been disabled.',
    'auth/user-not-found': 'No account exists for this email.',
  };
  return (code && messages[code]) || 'Authentication failed. Please try again.';
}

function profileFromDocument(firebaseUser: FirebaseUser, data: Partial<User>): User {
  return {
    id: firebaseUser.uid,
    fullName: data.fullName || firebaseUser.displayName || '',
    email: firebaseUser.email || '',
    phone: data.phone || '',
    city: data.city || '',
    accountType: data.accountType || 'individual',
    role: data.role || 'receiver',
    organizationName: data.organizationName,
    organizationType: data.organizationType,
    address: data.address,
    avatarUrl: data.avatarUrl,
    joinedAt: data.joinedAt || new Date().toISOString(),
    bio: data.bio || '',
  };
}

async function loadProfile(firebaseUser: FirebaseUser): Promise<User> {
  const snapshot = await getDoc(doc(db, 'users', firebaseUser.uid));
  if (!snapshot.exists()) throw new Error('Your account profile is missing. Contact an administrator.');
  return profileFromDocument(firebaseUser, snapshot.data() as Partial<User>);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser || !firebaseUser.emailVerified) {
        setUser(null);
        return;
      }
      try {
        setUser(await loadProfile(firebaseUser));
      } catch {
        setUser(null);
      }
    });
  }, []);

  const login = useCallback(async (email: string, password: string, rememberMe: boolean) => {
    try {
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
      const credentials = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (!credentials.user.emailVerified) {
        await signOut(auth);
        return { success: false, error: 'Please verify your email before signing in.' };
      }
      const profile = await loadProfile(credentials.user);
      if (profile) await updateDoc(doc(db, 'users', credentials.user.uid), { status: 'active' });
      setUser(profile);
      return { success: true, role: profile.role };
    } catch (error) {
      return { success: false, error: getAuthError(error) };
    }
  }, []);

  const register = useCallback(async (data: RegistrationData) => {
    try {
      const credentials = await createUserWithEmailAndPassword(auth, data.email.trim(), data.password);
      const joinedAt = new Date().toISOString();
      const profile = {
        fullName: data.fullName.trim(),
        email: credentials.user.email,
        phone: data.phone.trim(),
        city: data.city.trim(),
        accountType: data.accountType,
        role: data.role === 'admin' ? 'receiver' : data.role,
        organizationName: data.organizationName?.trim() || null,
        organizationType: data.organizationType || null,
        address: data.address?.trim() || null,
        joinedAt,
        status: 'pending_verification',
      };
      await setDoc(doc(db, 'users', credentials.user.uid), profile);
      await updateFirebaseProfile(credentials.user, { displayName: profile.fullName });
      await sendEmailVerification(credentials.user);
      await signOut(auth);
      return { success: true };
    } catch (error) {
      return { success: false, error: getAuthError(error) };
    }
  }, []);

  const logout = useCallback(() => {
    void signOut(auth);
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (updates: Partial<User>) => {
    if (!auth.currentUser) return;
    const { email, ...editableUpdates } = updates;
    const profileUpdates = Object.fromEntries(
      Object.entries(editableUpdates).filter(([key, value]) => value !== undefined && !['id', 'joinedAt', 'role'].includes(key)),
    ) as Partial<User>;
    if (email && email !== auth.currentUser.email) await updateEmail(auth.currentUser, email);
    if (profileUpdates.fullName) await updateFirebaseProfile(auth.currentUser, { displayName: profileUpdates.fullName });
    const persistedUpdates = email ? { ...profileUpdates, email } : profileUpdates;
    await updateDoc(doc(db, 'users', auth.currentUser.uid), persistedUpdates);
    setUser((previous) => previous ? { ...previous, ...persistedUpdates, email: email || previous.email } : previous);
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { success: true };
    } catch (error) {
      return { success: false, error: getAuthError(error) };
    }
  }, []);

  const resendVerificationEmail = useCallback(async (email: string, password: string) => {
    try {
      const credentials = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (credentials.user.emailVerified) {
        await signOut(auth);
        return { success: false, error: 'This account is already verified. Please sign in.' };
      }
      await sendEmailVerification(credentials.user);
      await signOut(auth);
      return { success: true };
    } catch (error) {
      return { success: false, error: getAuthError(error) };
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateProfile,
        requestPasswordReset,
        resendVerificationEmail,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
