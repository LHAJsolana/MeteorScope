import { fail, ok } from "@/lib/api/response";
import { captureException, monitoringStatus } from "@/lib/monitoring/sentry";

export async function POST() {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_MONITORING_TEST !== "true") {
    return fail("MONITORING_TEST_DISABLED", "Monitoring test route is disabled in production.", 404, false);
  }
  const error = new Error("Development monitoring test");
  captureException(error, { route: "monitoring-test" });
  return ok({ captured: true, monitoring: monitoringStatus() });
}
