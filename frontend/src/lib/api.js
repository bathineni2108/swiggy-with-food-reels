async function request(url, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    credentials: 'include',
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : { message: await response.text() };

  if (!response.ok) {
    const errorMessage =
      data?.message ||
      data?.error ||
      (response.status === 413
        ? 'File is too large. Maximum allowed size is 10 MB.'
        : `Request failed (${response.status})`);
    const error = new Error(errorMessage);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  getSession: () => request('/api/auth/me'),

  registerUser: (payload) =>
    request('/api/auth/user/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  loginUser: (payload) =>
    request('/api/auth/user/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logoutUser: () =>
    request('/api/auth/user/logout', {
      method: 'POST',
    }),

  registerPartner: (payload) =>
    request('/api/auth/foodpartner/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  loginPartner: (payload) =>
    request('/api/auth/foodpartner/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logoutPartner: () =>
    request('/api/auth/foodpartner/logout', {
      method: 'POST',
    }),

  listFood: () => request('/api/food'),
  listPartnerFood: () => request('/api/food/partner'),
  addFood: (formData) =>
    request('/api/food', {
      method: 'POST',
      body: formData,
    }),
};
