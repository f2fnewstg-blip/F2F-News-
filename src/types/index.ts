export type SocialLinks = {
  facebookurl?: string | null;
  instagramurl?: string | null;
  twitterurl?: string | null;
  youtubeurl?: string | null;
  youtubchannelurl?: string | null;
};

export type NavItem = {
  href: string;
  label: string;
};

export type ApiResult<T = undefined> = {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
};
