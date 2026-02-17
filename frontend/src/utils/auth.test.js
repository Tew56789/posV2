import { clearSession, getStoredToken, getStoredUser } from './auth';

describe('auth utils', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('getStoredToken returns empty string when token is missing', () => {
    expect(getStoredToken()).toBe('');
  });

  test('getStoredUser returns null for invalid json', () => {
    localStorage.setItem('user', '{invalid-json}');
    expect(getStoredUser()).toBeNull();
  });

  test('clearSession removes token and user', () => {
    localStorage.setItem('token', 'abc');
    localStorage.setItem('user', JSON.stringify({ id: 1 }));
    clearSession();
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });
});

