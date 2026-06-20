export const defaultCredentials = {
  personal: {
    email: "personal@gst.com",
    password: "password123",
    user: {
      id: "demo-personal-user",
      name: "Demo Personal User",
      email: "personal@gst.com",
    },
    token: "demo_personal_token",
  },
  business: {
    email: "business@gst.com",
    password: "password123",
    user: {
      id: "demo-business-user",
      name: "Demo Business Account",
      email: "business@gst.com",
    },
    accessToken: "demo_business_token",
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
