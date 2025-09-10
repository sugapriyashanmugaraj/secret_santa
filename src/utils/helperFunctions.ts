export const isValidEmail = (email: string): boolean => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const hasMinLength = (text: string, min: number = 3): boolean => {
  return text.trim().length >= min;
};

export const isNotEmpty = (text: string): boolean => {
  return text.trim().length > 0;
};
