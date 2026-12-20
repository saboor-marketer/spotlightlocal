import Link from "next/link";
import { Logo } from "@/components/shell";
import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <Logo />
      <p className="mt-8 text-6xl font-semibold text-blue-700">404</p>
      <h1 className="mt-3 text-2xl font-semibold text-slate-900">Page not found</h1>
      <p className="mt-2 max-w-md text-slate-500">The page you're looking for doesn't exist or you may not have access to it.</p>
      <Link href="/" className="mt-6"><Button>Back to homepage</Button></Link>
    </div>
  );
}