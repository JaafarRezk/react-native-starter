export interface RequestOtpPayload {
  phone: string;
  lang?: "ar" | "en";
}

export interface VerifyOtpPayload {
  phone: string;
  code: string;
}

export interface CompleteRegistrationPayload {
  phone: string;
  username: string;
  gender: "male" | "female";
  city: string;
  DataofBirth: string; // ISO date string  e.g. "1995-06-15"
  image?: {
    uri: string; // local file URI from expo-image-picker
    name: string; // filename  e.g. "profile.jpg"
    type: string; // MIME type e.g. "image/jpeg"
  };
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  needsCompletion: boolean;
  role: string;
  entityId?: string;
}
