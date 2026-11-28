import {
  addDoc,
  collection,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';

export async function createServiceRequest(data) {
  const ref = await addDoc(collection(db, 'serviceRequests'), {
    ...data,
    status: 'new',
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

// Admin only
export async function getAllServiceRequests() {
  const snapshot = await getDocs(collection(db, 'serviceRequests'));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function setServiceRequestStatus(id, status) {
  await updateDoc(doc(db, 'serviceRequests', id), { status });
}