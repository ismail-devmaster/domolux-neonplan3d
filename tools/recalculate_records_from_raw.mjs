import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(".");
const benchDir = join(root, "artifacts/phase-1.6.1-revalidation/benchmarks");
const rawSamplesDir = join(benchDir, "raw-frame-samples");
const resultsFile = join(benchDir, "revalidation_benchmark_results.json");

const records = JSON.parse(readFileSync(resultsFile, "utf8"));

for (const rec of records) {
  const slug = `${rec.resolution}_${rec.tier.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_run${rec.run}`;
  const rawFile = join(rawSamplesDir, `raw_${slug}.json`);
  const rawSamples = JSON.parse(readFileSync(rawFile, "utf8"));
  const N = rawSamples.length;

  const sorted = [...rawSamples].sort((a, b) => a - b);
  rec.p50Ms = Number(sorted[Math.floor(N * 0.50)].toFixed(2));
  rec.p95Ms = Number(sorted[Math.floor(N * 0.95)].toFixed(2));
  rec.p99Ms = Number(sorted[Math.floor(N * 0.99)].toFixed(2));

  rec.countGt16_7 = rawSamples.filter((f) => f > 16.7).length;
  rec.pctGt16_7 = Number(((rec.countGt16_7 / N) * 100).toFixed(2));

  rec.countGt25_0 = rawSamples.filter((f) => f > 25.0).length;
  rec.pctGt25_0 = Number(((rec.countGt25_0 / N) * 100).toFixed(2));

  rec.countGt33_3 = rawSamples.filter((f) => f > 33.3).length;
  rec.pctGt33_3 = Number(((rec.countGt33_3 / N) * 100).toFixed(2));

  rec.countGt50_0 = rawSamples.filter((f) => f > 50.0).length;
  rec.pctGt50_0 = Number(((rec.countGt50_0 / N) * 100).toFixed(2));

  const worstCount = Math.max(1, Math.floor(N * 0.01));
  const worstSlice = sorted.slice(N - worstCount);
  const worstMean = worstSlice.reduce((a, b) => a + b, 0) / worstCount;
  rec.onePercentLowFps = Number((1000 / worstMean).toFixed(2));
}

writeFileSync(resultsFile, JSON.stringify(records, null, 2));
console.log("Successfully re-synced summary records with raw sample files.");
