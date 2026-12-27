import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap intro">
      <h1>This page doesn&rsquo;t exist</h1>
      <p><Link href="/">See fresher jobs</Link></p>
    </div>
  );
}
