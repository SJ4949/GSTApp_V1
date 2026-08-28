export const defaultCredentials = {
  personal: {
    email: "aarav@gst.com",
    password: "travel@123",
    user: {
      id: "uuid-1a2b-3c4d",
      name: "Aarav Sharma",
      email: "aarav@gst.com",
      phone: "+91 98100 11111",
      type: "personal",
      isActive: true,
    },
    token: "demo-personal-token",
    refreshToken: "demo-personal-refresh-token",
  },
  business: {
    email: "himalayan@gst.com",
    password: "biz@123",
    user: {
      id: "uuid-biz-001",
      name: "Rajiv Thakur",
      email: "himalayan@gst.com",
      phone: "+91 94100 10001",
      type: "business",
      businessName: "Himalayan Ventures",
      isActive: true,
    },
    accessToken: "demo-business-token",
    refreshToken: "demo-business-refresh-token",
  },
} as const;

export function isDefaultCredential(
  type: keyof typeof defaultCredentials,
  email: string,
  password: string
) {
  const account = defaultCredentials[type];

  return (
    email.trim().toLowerCase() === account.email &&
    password === account.password
  );
}

export function getDefaultLoginData(
  type: keyof typeof defaultCredentials,
  email: string,
  password: string
) {
  if (!isDefaultCredential(type, email, password)) return null;

  const account = defaultCredentials[type];
  return {
    user: account.user,
    token: "token" in account ? account.token : account.accessToken,
    accessToken: "accessToken" in account ? account.accessToken : account.token,
    refreshToken: account.refreshToken,
  };
}
