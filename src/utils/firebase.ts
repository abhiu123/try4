import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  deleteDoc, 
  collection,
  writeBatch
} from "firebase/firestore";
import { EmployeeInfo, DayRecord } from "../types";
import firebaseConfigJson from "../../firebase-applet-config.json";

// Safe loading of environment variables
const metaEnv = (import.meta as any).env || {};

const firebaseConfig = {
  apiKey: metaEnv.VITE_FIREBASE_API_KEY || firebaseConfigJson.apiKey,
  authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || firebaseConfigJson.authDomain,
  projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || firebaseConfigJson.projectId,
  storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || firebaseConfigJson.storageBucket,
  messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseConfigJson.messagingSenderId,
  appId: metaEnv.VITE_FIREBASE_APP_ID || firebaseConfigJson.appId,
};

// Check if all necessary credentials are provided
export const isFirebaseConfigured = (): boolean => {
  return !!(
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
  );
};

/**
 * Utility to detect if an error is due to being offline or experiencing network connectivity issues
 */
export const isOfflineError = (err: any): boolean => {
  if (!err) return false;
  const errMsg = String(err.message || err).toLowerCase();
  return (
    errMsg.includes("offline") ||
    errMsg.includes("network") ||
    errMsg.includes("internet") ||
    errMsg.includes("failed to get document") ||
    err.code === 'unavailable' ||
    err.code === 'failed-precondition'
  );
};

// Lazy initialization of Firebase instance
let db: ReturnType<typeof getFirestore> | null = null;

export function getFirestoreDB() {
  if (!isFirebaseConfigured()) {
    return null;
  }
  
  if (!db) {
    try {
      const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
      db = getFirestore(app);
    } catch (error) {
      console.error("Failed to initialize Firebase app or Firestore:", error);
    }
  }
  return db;
}

/**
 * Fetch all employees from Firebase
 */
export async function dbFetchEmployees(): Promise<EmployeeInfo[] | null> {
  const store = getFirestoreDB();
  if (!store) return null;

  try {
    const querySnapshot = await getDocs(collection(store, "employees"));
    const employeesList: EmployeeInfo[] = [];
    querySnapshot.forEach((docSnap) => {
      employeesList.push(docSnap.data() as EmployeeInfo);
    });
    return employeesList.length > 0 ? employeesList : [];
  } catch (err) {
    if (isOfflineError(err)) {
      console.warn("Offline or network issue fetching employees from Firestore. Client is offline.");
    } else {
      console.error("Error fetching employees from Firestore:", err);
    }
    throw err;
  }
}

/**
 * Save a single employee profile
 */
export async function dbSaveEmployee(employee: EmployeeInfo): Promise<void> {
  const store = getFirestoreDB();
  if (!store) return;

  try {
    const docRef = doc(store, "employees", employee.id);
    await setDoc(docRef, {
      ...employee,
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    if (isOfflineError(err)) {
      console.warn(`[Offline Mode] Skip saving employee ${employee.id} to Firestore: client is offline.`);
    } else {
      console.error(`Error saving employee ${employee.id} to Firestore:`, err);
    }
    throw err;
  }
}

/**
 * Delete a single employee profile and all their attendance sheets
 */
export async function dbDeleteEmployee(employeeId: string): Promise<void> {
  const store = getFirestoreDB();
  if (!store) return;

  try {
    // Delete employee document
    const docRef = doc(store, "employees", employeeId);
    await deleteDoc(docRef);

    // Delete attendance documents for all 12 months (0 to 11)
    const batch = writeBatch(store);
    for (let monthIdx = 0; monthIdx < 12; monthIdx++) {
      const attendRef = doc(store, "attendance", `${employeeId}_${monthIdx}`);
      batch.delete(attendRef);
    }
    await batch.commit();
  } catch (err) {
    if (isOfflineError(err)) {
      console.warn(`[Offline Mode] Skip deleting employee ${employeeId} from Firestore: client is offline.`);
    } else {
      console.error(`Error deleting employee ${employeeId} from Firestore:`, err);
    }
    throw err;
  }
}

/**
 * Fetch attendance for a specific employee and month
 */
export async function dbFetchAttendance(employeeId: string, monthIndex: number, year: number = 2026): Promise<DayRecord[] | null> {
  const store = getFirestoreDB();
  if (!store) return null;

  try {
    const docRef = doc(store, "attendance", `${employeeId}_${year}_${monthIndex}`);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      return data.records as DayRecord[];
    }
    // Fallback to older format without year for backward compatibility if year is 2026
    if (year === 2026) {
      const oldDocRef = doc(store, "attendance", `${employeeId}_${monthIndex}`);
      const oldDocSnap = await getDoc(oldDocRef);
      if (oldDocSnap.exists()) {
        const data = oldDocSnap.data();
        return data.records as DayRecord[];
      }
    }
    return null;
  } catch (err) {
    if (isOfflineError(err)) {
      console.warn(`[Offline Mode] Skip fetching attendance for ${employeeId} year ${year} month ${monthIndex}: client is offline.`);
    } else {
      console.error(`Error fetching attendance for ${employeeId} year ${year} month ${monthIndex}:`, err);
    }
    throw err;
  }
}

/**
 * Save attendance for a specific employee and month
 */
export async function dbSaveAttendance(employeeId: string, monthIndex: number, records: DayRecord[], year: number = 2026): Promise<void> {
  const store = getFirestoreDB();
  if (!store) return;

  try {
    const docRef = doc(store, "attendance", `${employeeId}_${year}_${monthIndex}`);
    await setDoc(docRef, {
      employeeId,
      year,
      monthIndex,
      records,
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    if (isOfflineError(err)) {
      console.warn(`[Offline Mode] Skip saving attendance for ${employeeId} year ${year} month ${monthIndex}: client is offline.`);
    } else {
      console.error(`Error saving attendance for ${employeeId} year ${year} month ${monthIndex}:`, err);
    }
    throw err;
  }
}

/**
 * Sync entire local data backup to Firestore (Bulk Sync)
 */
export async function dbBulkSync(
  employees: EmployeeInfo[], 
  allMonthsData: { [year: number]: { [employeeId: string]: { [monthIndex: number]: DayRecord[] } } }
): Promise<void> {
  const store = getFirestoreDB();
  if (!store) return;

  try {
    // 1. Save all employees
    for (const emp of employees) {
      const empRef = doc(store, "employees", emp.id);
      await setDoc(empRef, {
        ...emp,
        updatedAt: new Date().toISOString()
      });
    }

    // 2. Save all attendance records across all years
    for (const yrStr of Object.keys(allMonthsData)) {
      const year = parseInt(yrStr);
      const employeesData = allMonthsData[year];
      if (!employeesData) continue;
      
      for (const empId of Object.keys(employeesData)) {
        const months = employeesData[empId];
        if (!months) continue;
        
        for (const mIdxStr of Object.keys(months)) {
          const monthIdx = parseInt(mIdxStr);
          const records = months[monthIdx];
          const attendRef = doc(store, "attendance", `${empId}_${year}_${monthIdx}`);
          await setDoc(attendRef, {
            employeeId: empId,
            year,
            monthIndex: monthIdx,
            records,
            updatedAt: new Date().toISOString()
          });
        }
      }
    }
  } catch (err) {
    if (isOfflineError(err)) {
      console.warn("Bulk synchronization skipped: client is offline.");
    } else {
      console.error("Bulk synchronization failed:", err);
    }
    throw err;
  }
}
