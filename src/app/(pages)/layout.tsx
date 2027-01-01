import type { ReactNode } from "react";
import Header from "@/components/Header";
import Sidebar from "@/components/docs/Sidebar";

export default function PagesLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Sidebar />
      <Header />
      <main className="lg:pl-[256px]">{children}</main>
    </>
  );
}
