import { useEffect, useState } from "react";
import { releaseConfig } from "@/lib/site";
export function useLatestRelease() {
  const [release, setRelease] = useState({
    ...releaseConfig,
    version: String(releaseConfig.version),
    downloadUrl: String(releaseConfig.downloadUrl),
    releasePageUrl: String(releaseConfig.releasePageUrl),
    checked: false,
    loading: true,
  });
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/release", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data) => {
        if (
          typeof data.version !== "string" ||
          typeof data.downloadUrl !== "string" ||
          typeof data.releasePageUrl !== "string"
        )
          throw Error();
        setRelease((previous) => ({ ...previous, ...data, loading: false }));
      })
      .catch(() => {
        if (!controller.signal.aborted) setRelease((previous) => ({ ...previous, loading: false }));
      });
    return () => controller.abort();
  }, []);
  return release;
}
