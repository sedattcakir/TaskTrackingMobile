import {getTasks, updateTask, updateTaskStatus} from '../src/services/taskService';
import {User} from '../src/types/auth';

const mockGet = jest.fn();
const mockWhere = jest.fn(() => ({get: mockGet}));
const mockUpdate = jest.fn();
const mockDocGet = jest.fn();

jest.mock('@react-native-firebase/firestore', () => () => ({
  collection: () => ({
    get: mockGet,
    where: mockWhere,
    doc: () => ({update: mockUpdate, get: mockDocGet}),
  }),
}));
jest.mock('../src/services/projectService', () => ({
  getProjects: async () => [{id: 'p1', title: 'Proje'}],
}));
jest.mock('../src/services/userService', () => ({getUsers: async () => []}));

const user = (role: User['role']): User => ({
  id: 'u1',
  name: 'Ayşe',
  email: 'ayse@example.com',
  role,
});
const snapshot = (id: string, createdTime: string) => ({
  id,
  data: () => ({title: id, createdTime}),
});

beforeEach(() => {
  jest.clearAllMocks();
  mockGet.mockResolvedValue({
    docs: [
      snapshot('eski', '2026-01-01T00:00:00.000Z'),
      snapshot('yeni', '2026-02-01T00:00:00.000Z'),
    ],
  });
  mockDocGet.mockResolvedValue({id: 't1', exists: () => true, data: () => ({})});
});

test('personel yalnızca kendisine atanan görevleri sorgular', async () => {
  await getTasks(user('Personel'));

  expect(mockWhere).toHaveBeenCalledWith('assignedUserIds', 'array-contains', 'u1');
});

test('admin tüm görevleri en yeniden eskiye görür', async () => {
  const tasks = await getTasks(user('Admin'));

  expect(mockWhere).not.toHaveBeenCalled();
  expect(tasks.map(task => task.id)).toEqual(['yeni', 'eski']);
});

test('görev düzenlenince gönderilmeyen tarihler korunur', async () => {
  await updateTask('t1', {
    title: 'Görev',
    statusCode: 1,
    priority: 1,
    projectId: 'p1',
    userIds: [],
  });

  const update = mockUpdate.mock.calls[0][0];
  expect(update).not.toHaveProperty('startDate');
  expect(update).not.toHaveProperty('completionDate');
});

test('durum güncellemesi yalnızca durum alanını yazar', async () => {
  await updateTaskStatus('t1', 2);

  expect(mockUpdate).toHaveBeenCalledWith({statusCode: 2});
});

test('olmayan görev için hata verir', async () => {
  mockDocGet.mockResolvedValue({id: 'x', exists: () => false, data: () => undefined});

  await expect(updateTaskStatus('x', 1)).rejects.toThrow('Görev bulunamadı.');
});
