import {readFileSync} from 'node:fs';
import {after, before, beforeEach, test} from 'node:test';
import {fileURLToPath} from 'node:url';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';

let env;
const as = uid => env.authenticatedContext(uid).firestore();
const myTasks = (db, uid) =>
  query(collection(db, 'tasks'), where('assignedUserIds', 'array-contains', uid));

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-tasktracking',
    firestore: {
      host: '127.0.0.1',
      port: 8080,
      rules: readFileSync(
        fileURLToPath(new URL('../firestore.rules', import.meta.url)),
        'utf8',
      ),
    },
  });
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    await setDoc(doc(db, 'users/admin'), {role: 'Admin'});
    await setDoc(doc(db, 'users/ayse'), {role: 'Personel'});
    await setDoc(doc(db, 'users/can'), {role: 'Personel'});
    await setDoc(doc(db, 'tasks/t1'), {
      title: 'Görev',
      statusCode: 0,
      assignedUserIds: ['ayse'],
    });
    await setDoc(doc(db, 'projects/p1'), {title: 'Proje'});
    await setDoc(doc(db, 'auditLogs/l1'), {action: 'Kayıt'});
  });
});

after(() => env.cleanup());

test('giriş yapmayan hiçbir veriyi okuyamaz', async () => {
  const db = env.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(db, 'tasks/t1')));
  await assertFails(getDoc(doc(db, 'projects/p1')));
  await assertFails(getDoc(doc(db, 'users/ayse')));
});

test('personel yalnızca kendi görevlerini okur', async () => {
  await assertSucceeds(getDoc(doc(as('ayse'), 'tasks/t1')));
  await assertSucceeds(getDocs(myTasks(as('ayse'), 'ayse')));
  await assertFails(getDoc(doc(as('can'), 'tasks/t1')));
  await assertFails(getDocs(collection(as('ayse'), 'tasks')));
});

test('personel yalnızca durumu değiştirir', async () => {
  const task = doc(as('ayse'), 'tasks/t1');
  await assertSucceeds(updateDoc(task, {statusCode: 1}));
  await assertFails(updateDoc(task, {title: 'Başka'}));
  await assertFails(updateDoc(task, {statusCode: 9}));
  await assertFails(deleteDoc(task));
  await assertFails(updateDoc(doc(as('can'), 'tasks/t1'), {statusCode: 1}));
});

test('personel yetkisini yükseltemez ve başka profilleri okuyamaz', async () => {
  await assertSucceeds(getDoc(doc(as('ayse'), 'users/ayse')));
  await assertFails(updateDoc(doc(as('ayse'), 'users/ayse'), {role: 'Admin'}));
  await assertFails(getDoc(doc(as('ayse'), 'users/can')));
  await assertFails(getDoc(doc(as('ayse'), 'auditLogs/l1')));
});

test('admin görev, proje ve kullanıcıları yönetir', async () => {
  const db = as('admin');
  await assertSucceeds(getDocs(collection(db, 'tasks')));
  await assertSucceeds(addDoc(collection(db, 'tasks'), {title: 'Yeni', assignedUserIds: []}));
  await assertSucceeds(addDoc(collection(db, 'projects'), {title: 'Yeni'}));
  await assertSucceeds(deleteDoc(doc(db, 'users/can')));
  await assertSucceeds(getDocs(collection(db, 'auditLogs')));
  await assertFails(addDoc(collection(db, 'auditLogs'), {action: 'Sahte'}));
});
