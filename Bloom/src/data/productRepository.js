// DATA LAYER – repository for products stored in Cloud Firestore (Lessons 13 and 14).
// The Shelf screen uses these operations without knowing how Firestore works inside.

import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebaseConfig";

const COLLECTION_NAME = "products";

export const productRepository = {
  // READ in real time. Returns the unsubscribe function, so the screen can stop listening.
  listen(onChange, onError) {
    return onSnapshot(
      collection(db, COLLECTION_NAME),
      (snapshot) => {
        const products = snapshot.docs.map((document) => ({
          ...document.data(),
          id: document.id,
        }));
        onChange(products);
      },
      onError
    );
  },

  // CREATE: Firestore creates the document ID automatically
  async add(product) {
    await addDoc(collection(db, COLLECTION_NAME), product);
  },

  // UPDATE a document by its ID
  async update(id, product) {
    await updateDoc(doc(db, COLLECTION_NAME, id), product);
  },

  // DELETE a document by its ID
  async remove(id) {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
  },
};
