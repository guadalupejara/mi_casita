import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from '../../lib/firebase';
import { Display } from '../../Types/types';

export const addDisplayToDB = async (display: Display, uid: string) => {
  const docRef = await addDoc(collection(db, "displays"), {
    ...display,
    uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};