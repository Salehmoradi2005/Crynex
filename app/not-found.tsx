import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <Link href="/" className="mt-3 inline-block text-accent hover:underline">Back to the dashboard</Link>
    </div>
  );
}
