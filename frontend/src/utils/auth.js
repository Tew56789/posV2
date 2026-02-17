export const getStoredToken = () => localStorage.getItem('token') || '';

export const clearSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const getStoredUser = () => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;

  try {
    const parsed = JSON.parse(userStr);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};

