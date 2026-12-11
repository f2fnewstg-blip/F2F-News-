import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./admin.css";

export const metadata: Metadata = {
  title: { default: "Admin | F2F News Channel", template: "%s | F2F Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster position="top-right" richColors closeButton />
    </>
  );
}
