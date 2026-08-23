declare module 'firebase/auth' {
  export interface User {
    uid: string;
    email: string | null;
    displayName: string | null;
    emailVerified: boolean;
  }

  export interface Auth {
    currentUser: User | null;
  }

  export const browserLocalPersistence: unknown;
  export const browserSessionPersistence: unknown;
  export const getAuth: (...args: unknown[]) => Auth;
  export const createUserWithEmailAndPassword: (...args: unknown[]) => Promise<{ user: User }>;
  export const onAuthStateChanged: (auth: unknown, callback: (user: User | null) => void | Promise<void>) => () => void;
  export const sendEmailVerification: (user: User) => Promise<void>;
  export const sendPasswordResetEmail: (auth: unknown, email: string) => Promise<void>;
  export const setPersistence: (auth: Auth, persistence: unknown) => Promise<void>;
  export const signInWithEmailAndPassword: (...args: unknown[]) => Promise<{ user: User }>;
  export const signOut: (auth: unknown) => Promise<void>;
  export const updateEmail: (user: User, email: string) => Promise<void>;
  export const updateProfile: (user: User, profile: { displayName?: string }) => Promise<void>;
}
