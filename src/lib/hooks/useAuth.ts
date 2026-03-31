"use client";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useAuthStore, type UserRole } from "@/lib/stores/authStore";

// Admin UID — k.limpens@stichtinglvo.nl
const ADMIN_UID = "CyMBCtNfazVBrC0L9VePCmMzi422";

function determineRole(uid: string): UserRole {
  return uid === ADMIN_UID ? "admin" : "student";
}

export function useAuth() {
  const { user, role, loading, setUser, setRole, setLoading } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const role = determineRole(firebaseUser.uid);
        try {
          const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
          if (userDoc.exists()) {
            // If role in Firestore differs from UID-based role, update it
            const storedRole = userDoc.data().role as UserRole;
            if (storedRole !== role) {
              await setDoc(doc(db, "users", firebaseUser.uid), { role }, { merge: true });
            }
            setRole(role);
          } else {
            // Create user document with UID-based role
            await setDoc(doc(db, "users", firebaseUser.uid), {
              role,
              name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Gebruiker",
              email: firebaseUser.email,
              locale: "nl-NL",
              classIds: [],
              createdAt: new Date().toISOString(),
            });
            setRole(role);
          }
        } catch {
          setRole(role);
        }
      } else {
        setRole("student");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser, setRole, setLoading]);

  const login = async (email: string, password: string) => {
    try {
      // Demo mode: try sign in first, then create account
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      // Account doesn't exist, create it (demo mode)
      await createUserWithEmailAndPassword(auth, email, password);
    }
  };

  const logout = async () => {
    await auth.signOut();
  };

  return { user, role, loading, login, logout };
}
