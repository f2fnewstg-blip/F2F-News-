import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Subject is required").max(200),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(5000),
  website: z.string().max(0).optional().or(z.literal("")),
});

export const advertisingSchema = z.object({
  companyname: z.string().trim().min(2, "Company name is required").max(150),
  contactperson: z.string().trim().min(2, "Contact person is required").max(100),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  advertisingtype: z.string().trim().min(2, "Advertising type is required"),
  budgetrange: z.string().trim().max(100).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(5000),
  website: z.string().max(0).optional().or(z.literal("")),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
});

export const newsArticleSchema = z.object({
  title: z.string().trim().min(5).max(300),
  slug: z.string().trim().min(3).max(180).optional(),
  excerpt: z.string().trim().max(500).optional().or(z.literal("")),
  content: z.string().trim().min(20),
  featuredimage: z.string().optional().or(z.literal("")),
  imagealt: z.string().max(200).optional().or(z.literal("")),
  imagecaption: z.string().max(300).optional().or(z.literal("")),
  categoryid: z.string().min(1),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"]),
  isfeatured: z.boolean().optional(),
  isbreaking: z.boolean().optional(),
  istrending: z.boolean().optional(),
  publishedat: z.string().optional().nullable(),
  scheduledat: z.string().optional().nullable(),
  seotitle: z.string().max(70).optional().or(z.literal("")),
  metadescription: z.string().max(180).optional().or(z.literal("")),
  canonicalurl: z.string().optional().or(z.literal("")),
  ogimage: z.string().optional().or(z.literal("")),
  tags: z.array(z.string()).optional(),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  nameen: z.string().trim().max(100).optional().or(z.literal("")),
  slug: z.string().trim().min(2).max(120).optional(),
  description: z.string().max(1000).optional().or(z.literal("")),
  image: z.string().optional().or(z.literal("")),
  seotitle: z.string().max(70).optional().or(z.literal("")),
  metadescription: z.string().max(180).optional().or(z.literal("")),
  sortorder: z.coerce.number().int().min(0).optional(),
  isactive: z.boolean().optional(),
});

export const videoSchema = z.object({
  title: z.string().trim().min(3).max(250),
  slug: z.string().trim().min(3).max(180).optional(),
  description: z.string().max(2000).optional().or(z.literal("")),
  youtubeurl: z.string().url(),
  thumbnail: z.string().optional().or(z.literal("")),
  categoryid: z.string().optional().nullable(),
  isfeatured: z.boolean().optional(),
  ispublished: z.boolean().optional(),
  publishedat: z.string().optional().nullable(),
  seotitle: z.string().max(70).optional().or(z.literal("")),
  metadescription: z.string().max(180).optional().or(z.literal("")),
});

export const settingsSchema = z.object({
  websitename: z.string().min(2).max(120),
  tagline: z.string().max(120).optional().or(z.literal("")),
  logo: z.string().optional().or(z.literal("")),
  favicon: z.string().optional().or(z.literal("")),
  contactemail: z.string().email().optional().or(z.literal("")),
  contactphone: z.string().max(40).optional().or(z.literal("")),
  contactphonealt: z.string().max(40).optional().or(z.literal("")),
  contactphonealtlabel: z.string().max(80).optional().or(z.literal("")),
  contactaddress: z.string().max(300).optional().or(z.literal("")),
  facebookurl: z.string().url().optional().or(z.literal("")),
  instagramurl: z.string().url().optional().or(z.literal("")),
  twitterurl: z.string().url().optional().or(z.literal("")),
  youtubeurl: z.string().url().optional().or(z.literal("")),
  youtubchannelurl: z.string().url().optional().or(z.literal("")),
  footertext: z.string().max(500).optional().or(z.literal("")),
  aboutcontent: z.string().optional().or(z.literal("")),
  missioncontent: z.string().optional().or(z.literal("")),
  visioncontent: z.string().optional().or(z.literal("")),
  valuescontent: z.string().optional().or(z.literal("")),
  commitmentcontent: z.string().optional().or(z.literal("")),
  privatypolicy: z.string().optional().or(z.literal("")),
  termsandconditions: z.string().optional().or(z.literal("")),
  disclaimer: z.string().optional().or(z.literal("")),
  seodefaulttitle: z.string().max(70).optional().or(z.literal("")),
  seodefaultdescription: z.string().max(180).optional().or(z.literal("")),
  googleanalyticsid: z.string().max(50).optional().or(z.literal("")),
  googlesearchconsole: z.string().max(120).optional().or(z.literal("")),
  mapsembedurl: z.string().optional().or(z.literal("")),
  newsletterenabled: z.boolean().optional(),
  livetvenabled: z.boolean().optional(),
  livetvyoutubeurl: z
    .string()
    .max(500)
    .optional()
    .or(z.literal(""))
    .refine(
      (v) => !v || v.startsWith("http") || /^[\w-]{11}$/.test(v) || /^UC[\w-]{22}$/.test(v),
      "Enter a YouTube URL, video id, or channel id",
    ),
  livetvtitle: z.string().max(120).optional().or(z.literal("")),
});

export const inquiryStatusSchema = z.object({
  status: z.enum(["PENDING", "CONTACTED", "RESOLVED", "SPAM"]),
});

export const mediaUpdateSchema = z.object({
  alttext: z.string().max(200).optional().or(z.literal("")),
  folder: z.string().max(60).optional(),
});

export const userCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  password: z.string().min(8).max(100),
  /** Primary staff tiers: Owner (ADMIN), Manager, Employee. Legacy EDITOR/AUTHOR still accepted. */
  role: z.enum(["ADMIN", "MANAGER", "EMPLOYEE", "EDITOR", "AUTHOR"]),
  isactive: z.boolean().optional(),
});

export const userUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().optional(),
  password: z.string().min(8).max(100).optional().or(z.literal("")),
  role: z.enum(["ADMIN", "MANAGER", "EMPLOYEE", "EDITOR", "AUTHOR"]).optional(),
  isactive: z.boolean().optional(),
});

export const adBannerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  imageurl: z.string().trim().min(1),
  linkurl: z.string().trim().optional().or(z.literal("")),
  position: z.enum(["home_top", "home_mid", "sidebar", "article_bottom", "footer"]),
  isactive: z.boolean().optional(),
  sortorder: z.coerce.number().int().min(0).optional(),
  startdate: z.string().optional().nullable(),
  enddate: z.string().optional().nullable(),
});
