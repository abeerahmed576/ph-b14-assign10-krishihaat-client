import type { Metadata } from "next";
import RootNavBar from "@/components/root/RootNavBar";
import RootFooter from "@/components/root/RootFooter";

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
      <RootNavBar />
      <main className="flex-1">{children}</main>
      <RootFooter />
    </div>
  );
}
