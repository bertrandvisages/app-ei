import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    // robots.txt exclu : sinon il redirige vers /login et Google lit la page
    // HTML de connexion comme un robots.txt (erreur dans Search Console).
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
