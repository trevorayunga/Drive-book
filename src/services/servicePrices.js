import { collection, doc, getDocs, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

// Returns { [serviceId]: { amount, unit } }
export async function getServicePrices() {
  const snapshot = await getDocs(collection(db, 'services'));
  return Object.fromEntries(snapshot.docs.map((d) => [d.id, d.data()]));
}

// Admin only. amount is a number, or null for "Quote on request".
export async function setServicePrice(id, { amount, unit }) {
  await setDoc(doc(db, 'services', id), { amount, unit });
}