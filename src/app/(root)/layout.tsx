import type { Metadata } from "next";
import NavBar from "@/components/root/RootNavBar";

export const metadata: Metadata = {
  title: "KrishiHaat | Farm-to-Home Harvest Pre-Order Platform",
  description: "",
};

export default function MainRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <NavBar />
      <main className="flex-1">{children}</main>
    </div>
  );
}
