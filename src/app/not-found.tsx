import Link from "next/link";

export default function RootNotFound() {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui", textAlign: "center", padding: "4rem" }}>
        <h1>Page not found</h1>
        <Link href="/en">Go to the Asali home page</Link>
      </body>
    </html>
  );
}
