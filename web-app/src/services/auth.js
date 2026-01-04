// Authentication services
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

// Register new user
export const registerUser = async (userData) => {
  try {
    const { email, password, displayName, department, role } = userData;
    
    // Create user account
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Update profile
    await updateProfile(user, {
      displayName: displayName
    });
    
    // Save user data to Firestore
    await setDoc(doc(db, 'users', user.uid), {
      email: email,
      displayName: displayName,
      department: department || '',
      role: role || 'user', // default to 'user', admin approval needed for 'admin'
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    return {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      role: role || 'user'
    };
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

// Sign in user
export const signInUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Get additional user data from Firestore
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    const userData = userDoc.exists() ? userDoc.data() : {};
    
    return {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      ...userData
    };
  } catch (error) {
    console.error('Sign in error:', error);
    throw error;
  }
};

// Sign out user
export const signOutUser = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Sign out error:', error);
    throw error;
  }
};

// Get current user data
export const getCurrentUserData = async (uid) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    return userDoc.exists() ? userDoc.data() : null;
  } catch (error) {
    console.error('Error fetching user data:', error);
    throw error;
  }
};

// Listen to auth state changes
export const onAuthStateChange = (callback) => {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      // Get additional user data
      const userData = await getCurrentUserData(user.uid);
      callback({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        ...userData
      });
    } else {
      callback(null);
    }
  });
};