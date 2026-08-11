import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager,
  doc,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { 
  getAuth, 
  signInAnonymously, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
  onAuthStateChanged,
  User 
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore with persistent cache for real offline PWA support
let db;
try {
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager()
    })
  });
} catch {
  db = getFirestore(app);
}

// Initialize Firebase Auth
export const auth = getAuth(app);
export const firestore = db;

// Save user profile document in Firestore collection 'users'
export async function saveUserProfileInFirestore(user: User, customDisplayName?: string): Promise<void> {
  if (!user || user.isAnonymous) return;
  
  try {
    const userRef = doc(firestore, 'users', user.uid);
    const userSnap = await getDoc(userRef);
    
    const displayName = customDisplayName || user.displayName || user.email?.split('@')[0] || 'Usuario';
    
    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email || '',
        displayName: displayName,
        photoURL: user.photoURL || '',
        createdAt: new Date().toISOString()
      });
    } else {
      await setDoc(userRef, {
        displayName: displayName,
        email: user.email || '',
        photoURL: user.photoURL || ''
      }, { merge: true });
    }
  } catch (err) {
    console.error('Error guardando perfil en Firestore:', err);
  }
}

// Ensure Auth with fallback to Anonymous sign-in
export async function ensureAuth(): Promise<User> {
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        unsubscribe();
        if (!user.isAnonymous) {
          saveUserProfileInFirestore(user);
        }
        resolve(user);
      } else {
        try {
          const anonCred = await signInAnonymously(auth);
          unsubscribe();
          resolve(anonCred.user);
        } catch (error) {
          console.error('Error signing in anonymously:', error);
          reject(error);
        }
      }
    });
  });
}

// Auth Helper Functions
export async function registerWithEmailPassword(email: string, password: string, displayName: string): Promise<User> {
  try {
    const userCred = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCred.user;
    
    if (displayName.trim()) {
      await updateProfile(user, { displayName: displayName.trim() });
    }
    
    await saveUserProfileInFirestore(user, displayName.trim());
    return user;
  } catch (error: any) {
    throw new Error(getSpanishAuthErrorMessage(error));
  }
}

export async function loginWithEmailPassword(email: string, password: string): Promise<User> {
  try {
    const userCred = await signInWithEmailAndPassword(auth, email, password);
    const user = userCred.user;
    await saveUserProfileInFirestore(user);
    return user;
  } catch (error: any) {
    throw new Error(getSpanishAuthErrorMessage(error));
  }
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export async function resetPassword(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error: any) {
    throw new Error(getSpanishAuthErrorMessage(error));
  }
}

// User-friendly Spanish error messages
function getSpanishAuthErrorMessage(error: any): string {
  const code = error?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Este correo electrónico ya está registrado. Intenta iniciar sesión.';
    case 'auth/invalid-email':
      return 'El formato del correo electrónico no es válido.';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Correo o contraseña incorrectos. Verifica tus datos.';
    case 'auth/operation-not-allowed':
      return 'El proveedor de Correo y Contraseña no está habilitado en la Consola de Firebase (Authentication -> Sign-in method -> Email/Password).';
    case 'auth/too-many-requests':
      return 'Demasiados intentos fallidos. Inténtalo de nuevo más tarde.';
    default:
      return error?.message || 'Ocurrió un error con la autenticación.';
  }
}

export default app;

