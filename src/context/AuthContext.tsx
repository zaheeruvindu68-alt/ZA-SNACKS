import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import { isAuthorizedAdminDigest } from '../lib/adminCheck';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminChecking: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<{ verificationSent: boolean }>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function ensureCustomerProfile(currentUser: User, explicitName?: string) {
  const userRef = doc(db, 'users', currentUser.uid);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const displayName = (explicitName || currentUser.displayName || currentUser.email?.split('@')[0] || 'Customer').slice(0, 80);
      await setDoc(userRef, {
        uid: currentUser.uid,
        displayName,
        email: (currentUser.email || '').slice(0, 160),
        role: 'customer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${currentUser.uid}`);
  }
}

async function resolveAdminStatus(currentUser: User): Promise<boolean> {
  if (!currentUser.emailVerified) {
    return false;
  }

  const adminRef = doc(db, 'admins', currentUser.uid);
  try {
    const existingAdmin = await getDoc(adminRef);
    if (existingAdmin.exists() && existingAdmin.data()?.role === 'admin') {
      return true;
    }

    const eligible = await isAuthorizedAdminDigest(currentUser.email);
    if (eligible && currentUser.email) {
      await setDoc(adminRef, {
        uid: currentUser.uid,
        email: currentUser.email,
        role: 'admin',
        createdAt: serverTimestamp(),
      });
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setIsAdmin(false);
        setAdminChecking(false);
        return;
      }

      setAdminChecking(true);
      const adminOk = await resolveAdminStatus(nextUser);
      setIsAdmin(adminOk);
      setAdminChecking(false);
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    const credential = await signInWithPopup(auth, googleProvider);
    await ensureCustomerProfile(credential.user);
    const adminOk = await resolveAdminStatus(credential.user);
    setIsAdmin(adminOk);
  };

  const signInWithEmail = async (email: string, password: string) => {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    await ensureCustomerProfile(credential.user);
    const adminOk = await resolveAdminStatus(credential.user);
    setIsAdmin(adminOk);
  };

  const registerWithEmail = async (name: string, email: string, password: string) => {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const cleanName = name.trim().slice(0, 80);
    if (cleanName) {
      await updateProfile(credential.user, { displayName: cleanName });
    }
    await ensureCustomerProfile(credential.user, cleanName);
    let verificationSent = false;
    try {
      await sendEmailVerification(credential.user);
      verificationSent = true;
    } catch {
      verificationSent = false;
    }
    setIsAdmin(false);
    return { verificationSent };
  };

  const sendPasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const resendVerificationEmail = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        adminChecking,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        sendPasswordReset,
        resendVerificationEmail,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
