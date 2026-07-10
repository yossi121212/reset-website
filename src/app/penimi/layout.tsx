import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "פנימי — רוממות יומית",
  description: "דקה ביום של חוכמה יהודית, טבע ורוגע. בלי הטפות, בלי לימוד — רק רוממות.",
};

export default function PenimiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div dir="rtl" lang="he" className="font-[var(--font-hebrew)]">
      {children}
    </div>
  );
}
