import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  getDoc,
  setDoc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import { Subject, Student, Professor, Grade, User } from "../types";

enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

class DataService {
  // Users & Roles
  async getUserProfile(
    uid: string,
    email: string,
    name: string,
  ): Promise<User> {
    const path = `users/${uid}`;
    try {
      const docSnap = await getDoc(doc(db, "users", uid));
      if (docSnap.exists()) {
        const userData = docSnap.data() as User;

        // Auto-fix for previously created accounts during testing
        if (userData.role === "admin" && email !== "yacamo1489@gmail.com") {
          await updateDoc(doc(db, "users", uid), { role: "student" });
          userData.role = "student";
        }

        // Check if the user should actually be a professor
        if (userData.role === "student") {
          try {
            const profSnap = await getDocs(collection(db, "professors"));
            const isProf = profSnap.docs.some((doc) => {
              const data = doc.data();
              return (
                data.email && data.email.trim().toLowerCase() === email.trim().toLowerCase()
              );
            });

            if (isProf) {
               // Update in firestore
               try {
                 await updateDoc(doc(db, "users", uid), { role: "professor" });
                 userData.role = "professor";
               } catch (updateErr) {
                 console.error("Failed to update role to professor in Firestore", updateErr);
                 // Even if it fails, upgrade locally so they can use the app
                 userData.role = "professor"; 
               }
            }
          } catch (e) {
             console.error("fetch professor error existing student", e);
          }
        }

        return { uid, ...userData } as User;
      } else {
        const isAdminAccount = email === "yacamo1489@gmail.com";
        let role: "admin" | "professor" | "student" = isAdminAccount
          ? "admin"
          : "student";

        if (!isAdminAccount) {
          try {
            const profSnap = await getDocs(collection(db, "professors"));
            const isProf = profSnap.docs.some((doc) => {
              const data = doc.data();
              return (
                data.email && data.email.trim().toLowerCase() === email.trim().toLowerCase()
              );
            });
            if (isProf) {
              role = "professor";
            }
          } catch (e) {
            console.error("professors fetch block error:", e);
          }
        }

        const newUser: User = {
          uid,
          email,
          name,
          role,
          createdAt: new Date().toISOString(),
        };
        try {
          await setDoc(doc(db, "users", uid), newUser);
        } catch (e: any) {
          console.error("users create block error:", e);
          const err = new Error(e.message);
          (err as any).isCreateError = true;
          throw err;
        }
        return newUser;
      }
    } catch (error: any) {
      handleFirestoreError(error, error.isCreateError ? OperationType.CREATE : OperationType.GET, error.isCreateError ? `users create: ${uid}` : path);
      throw error;
    }
  }

  async updateUserRole(uid: string, role: User["role"]): Promise<void> {
    const path = `users/${uid}`;
    try {
      await updateDoc(doc(db, "users", uid), { role });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  // Subjects
  async getSubjects(): Promise<Subject[]> {
    const path = "subjects";
    try {
      const snapshot = await getDocs(collection(db, path));
      return snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() }) as Subject,
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  }

  async addSubject(subject: Omit<Subject, "id">): Promise<Subject> {
    const path = "subjects";
    try {
      const docRef = await addDoc(collection(db, path), subject);
      return { id: docRef.id, ...subject } as Subject;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
      throw error;
    }
  }

  async updateSubject(id: string, data: Partial<Subject>): Promise<void> {
    const path = `subjects/${id}`;
    try {
      await updateDoc(doc(db, "subjects", id), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  async deleteSubject(id: string): Promise<void> {
    const path = `subjects/${id}`;
    try {
      await deleteDoc(doc(db, "subjects", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  // Students
  async getStudents(): Promise<Student[]> {
    const path = "students";
    try {
      const snapshot = await getDocs(collection(db, path));
      return snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() }) as Student,
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  }

  async addStudent(student: Omit<Student, "id">): Promise<Student> {
    const path = "students";
    try {
      const docRef = await addDoc(collection(db, path), student);
      return { id: docRef.id, ...student } as Student;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
      throw error;
    }
  }

  async updateStudent(id: string, data: Partial<Student>): Promise<void> {
    const path = `students/${id}`;
    try {
      await updateDoc(doc(db, "students", id), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  async deleteStudent(id: string): Promise<void> {
    const path = `students/${id}`;
    try {
      await deleteDoc(doc(db, "students", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  // Professors
  async getProfessors(): Promise<Professor[]> {
    const path = "professors";
    try {
      const snapshot = await getDocs(collection(db, path));
      return snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() }) as Professor,
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  }

  async addProfessor(professor: Omit<Professor, "id">): Promise<Professor> {
    const path = "professors";
    try {
      const docRef = await addDoc(collection(db, path), professor);
      return { id: docRef.id, ...professor } as Professor;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
      throw error;
    }
  }

  async updateProfessor(id: string, data: Partial<Professor>): Promise<void> {
    const path = `professors/${id}`;
    try {
      await updateDoc(doc(db, "professors", id), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  async deleteProfessor(id: string): Promise<void> {
    const path = `professors/${id}`;
    try {
      await deleteDoc(doc(db, "professors", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  // Grades
  async getGrades(): Promise<Grade[]> {
    const path = "grades";
    try {
      const snapshot = await getDocs(collection(db, path));
      return snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() }) as Grade,
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  }

  async saveGrade(grade: Omit<Grade, "id">): Promise<Grade> {
    const path = "grades";
    try {
      const docRef = await addDoc(collection(db, path), grade);
      return { id: docRef.id, ...grade } as Grade;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
      throw error;
    }
  }

  async updateGrade(id: string, data: Partial<Grade>): Promise<void> {
    const path = `grades/${id}`;
    try {
      await updateDoc(doc(db, "grades", id), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  async deleteGrade(id: string): Promise<void> {
    const path = `grades/${id}`;
    try {
      await deleteDoc(doc(db, "grades", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  // Real-time listeners
  subscribeToSubjects(callback: (subjects: Subject[]) => void) {
    const path = "subjects";
    return onSnapshot(
      collection(db, path),
      (snapshot) => {
        callback(
          snapshot.docs.map(
            (doc) => ({ id: doc.id, ...doc.data() }) as Subject,
          ),
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );
  }

  subscribeToStudents(callback: (students: Student[]) => void, email?: string) {
    const path = "students";
    const q = email
      ? query(collection(db, path), where("email", "==", email))
      : collection(db, path);
    return onSnapshot(
      q,
      (snapshot) => {
        callback(
          snapshot.docs.map(
            (doc) => ({ id: doc.id, ...doc.data() }) as Student,
          ),
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );
  }

  subscribeToProfessors(callback: (professors: Professor[]) => void) {
    const path = "professors";
    return onSnapshot(
      collection(db, path),
      (snapshot) => {
        callback(
          snapshot.docs.map(
            (doc) => ({ id: doc.id, ...doc.data() }) as Professor,
          ),
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );
  }

  subscribeToGrades(callback: (grades: Grade[]) => void, studentId?: string) {
    const path = "grades";
    const q = studentId
      ? query(collection(db, path), where("studentId", "==", studentId))
      : collection(db, path);
    return onSnapshot(
      q,
      (snapshot) => {
        callback(
          snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Grade),
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );
  }
}

export const dataService = new DataService();
