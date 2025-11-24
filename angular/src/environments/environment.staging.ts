const backendBaseUrl = 'https://api.staging.snippetsvault.com';

export const environment = {
  production: true,

  backendBaseUrl,
  apiUrl: `${backendBaseUrl}/v1`,
  apiAuthUrl: `${backendBaseUrl}/v1/auth`,
  apiUserUrl: `${backendBaseUrl}/v1/user`,
};
