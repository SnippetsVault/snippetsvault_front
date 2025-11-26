const backendBaseUrl = 'http://localhost:8000';

export const environment = {
  production: false,

  backendBaseUrl,
  apiUrl: `${backendBaseUrl}/v1`,
  apiAuthUrl: `${backendBaseUrl}/v1/auth`,
  apiUserUrl: `${backendBaseUrl}/v1/user`,
  recaptchaSiteKey: '6LdPXhksAAAAAJl0HwlzXZ2VX9tH2nQs7fj7aqWP',
};
