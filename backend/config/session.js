let session = null;

export const sessionManager = {
  set: (data) => {
    session = {
      ...data,
      expiration: new Date(data.expiration)
    };
  },
  
  get: () => {
    if (session && session.expiration > new Date()) {
      return session;
    }
    return null;
  },
  
  clear: () => {
    session = null;
  },
  
  isValid: () => {
    return session && session.expiration > new Date();
  }
};