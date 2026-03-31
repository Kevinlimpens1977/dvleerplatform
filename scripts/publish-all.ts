import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

const app = initializeApp({
  apiKey: "AIzaSyCaZ6Xw_DUhatbj6Hzmm_24A8nU-nJKgZ0",
  authDomain: "dvleerplatform.firebaseapp.com",
  projectId: "dvleerplatform",
  storageBucket: "dvleerplatform.firebasestorage.app",
  messagingSenderId: "1095322059081",
  appId: "1:1095322059081:web:e2d3f3cc1d8d7dfb14da98",
});
const db = getFirestore(app);
const auth = getAuth(app);

async function publishAll() {
  await signInWithEmailAndPassword(auth, "k.limpens@stichtinglvo.nl", process.env.ADMIN_PASSWORD || "test123456");
  const snap = await getDocs(collection(db, "lessons"));
  let count = 0;
  for (const d of snap.docs) {
    await updateDoc(doc(db, "lessons", d.id), { published: true });
    count++;
  }
  console.log(`✅ ${count} lessen gepubliceerd!`);
  process.exit(0);
}
publishAll();
