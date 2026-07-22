import { ok } from "@/lib/api/response";
import { releaseMetadata } from "@/lib/release/metadata";

export async function GET() {
  return ok(
    {
      status: "healthy",
      application: "operating",
      release: releaseMetadata()
    }
  );
}
