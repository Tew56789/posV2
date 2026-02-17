const thaiPattern = /[\u0E00-\u0E7F]/;
const latinPattern = /[A-Za-z]/;

const pickFirstMessage = (error) => {
  const candidates = [
    error?.response?.data?.error,
    error?.response?.data?.message,
    error?.message,
  ];

  const found = candidates.find((value) => typeof value === 'string' && value.trim());
  return found ? found.trim() : '';
};

export const getApiErrorMessage = (error, fallbackMessage, language = 'en') => {
  const message = pickFirstMessage(error);
  if (!message) return fallbackMessage;

  const hasThai = thaiPattern.test(message);
  const hasLatin = latinPattern.test(message);

  if (language === 'th' && hasLatin && !hasThai) return fallbackMessage;
  if (language === 'en' && hasThai && !hasLatin) return fallbackMessage;

  return message;
};

