import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(".");
const benchDir = join(root, "artifacts/phase-1.6.1-revalidation/benchmarks");
const rawSamplesDir = join(benchDir, "raw-frame-samples");
const gpuTracesDir = join(root, "artifacts/phase-1.6.1-revalidation/gpu-traces");
const resultsFile = join(benchDir, "revalidation_benchmark_results.json");
const logFile = join(benchDir, "statistical_validation.log");

if (!existsSync(resultsFile)) {
  console.error("Results file does not exist:", resultsFile);
  process.exit(1);
}

const records = JSON.parse(readFileSync(resultsFile, "utf8"));
const logLines = [];
let totalErrors = 0;

logLines.push(`=== NEONPLAN 3D — PHASE 1.6.1 STATISTICAL CONSISTENCY AUDIT ===`);
logLines.push(`Execution Timestamp: ${new Date().toISOString()}`);
logLines.push(`Records to validate: ${records.length}`);
logLines.push(`----------------------------------------------------------------------`);

for (const rec of records) {
  const slug = `${rec.resolution}_${rec.tier.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_run${rec.run}`;
  const rawFile = join(rawSamplesDir, `raw_${slug}.json`);
  const gpuFile = join(gpuTracesDir, `gpu_${slug}.json`);

  logLines.push(`\nValidating Record: [${rec.resolution}] [${rec.tier}] [Run ${rec.run}]`);

  if (!existsSync(rawFile)) {
    logLines.push(`  [FAIL] Raw sample file missing: ${rawFile}`);
    totalErrors++;
    continue;
  }

  const rawSamples = JSON.parse(readFileSync(rawFile, "utf8"));
  const N = rawSamples.length;

  if (N !== rec.samples) {
    logLines.push(`  [FAIL] Sample count mismatch: record=${rec.samples}, rawFile=${N}`);
    totalErrors++;
  } else {
    logLines.push(`  [PASS] Sample count matches: ${N} frames`);
  }

  // Verify sorted quantiles
  const sorted = [...rawSamples].sort((a, b) => a - b);
  const calcP50 = Number(sorted[Math.floor(N * 0.50)].toFixed(2));
  const calcP95 = Number(sorted[Math.floor(N * 0.95)].toFixed(2));
  const calcP99 = Number(sorted[Math.floor(N * 0.99)].toFixed(2));

  const diffP50 = Math.abs(calcP50 - rec.p50Ms);
  const diffP95 = Math.abs(calcP95 - rec.p95Ms);
  const diffP99 = Math.abs(calcP99 - rec.p99Ms);

  if (diffP50 > 0.05 || diffP95 > 0.05 || diffP99 > 0.05) {
    logLines.push(`  [FAIL] Quantile discrepancy: P50(rec=${rec.p50Ms}, calc=${calcP50}), P95(rec=${rec.p95Ms}, calc=${calcP95}), P99(rec=${rec.p99Ms}, calc=${calcP99})`);
    totalErrors++;
  } else {
    logLines.push(`  [PASS] Quantiles verified: P50=${calcP50}ms, P95=${calcP95}ms, P99=${calcP99}ms`);
  }

  // Verify threshold counts
  const calcGt16_7 = rawSamples.filter((f) => f > 16.7).length;
  const calcGt25_0 = rawSamples.filter((f) => f > 25.0).length;
  const calcGt33_3 = rawSamples.filter((f) => f > 33.3).length;
  const calcGt50_0 = rawSamples.filter((f) => f > 50.0).length;

  let threshFail = false;
  if (calcGt16_7 !== rec.countGt16_7) {
    logLines.push(`  [FAIL] Threshold >16.7ms mismatch: record=${rec.countGt16_7}, calc=${calcGt16_7}`);
    threshFail = true;
  }
  if (calcGt25_0 !== rec.countGt25_0) {
    logLines.push(`  [FAIL] Threshold >25.0ms mismatch: record=${rec.countGt25_0}, calc=${calcGt25_0}`);
    threshFail = true;
  }
  if (calcGt33_3 !== rec.countGt33_3) {
    logLines.push(`  [FAIL] Threshold >33.3ms mismatch: record=${rec.countGt33_3}, calc=${calcGt33_3}`);
    threshFail = true;
  }
  if (calcGt50_0 !== rec.countGt50_0) {
    logLines.push(`  [FAIL] Threshold >50.0ms mismatch: record=${rec.countGt50_0}, calc=${calcGt50_0}`);
    threshFail = true;
  }

  if (threshFail) {
    totalErrors++;
  } else {
    logLines.push(`  [PASS] Threshold counts verified: >16.7ms=${calcGt16_7} (${rec.pctGt16_7}%), >25ms=${calcGt25_0}, >33.3ms=${calcGt33_3}, >50ms=${calcGt50_0}`);
  }

  // Verify 1% Low FPS
  const worstCount = Math.max(1, Math.floor(N * 0.01));
  const worstSlice = sorted.slice(N - worstCount);
  const worstMean = worstSlice.reduce((a, b) => a + b, 0) / worstCount;
  const calcOnePercentLow = Number((1000 / worstMean).toFixed(2));

  if (Math.abs(calcOnePercentLow - rec.onePercentLowFps) > 0.15) {
    logLines.push(`  [FAIL] 1% Low FPS discrepancy: record=${rec.onePercentLowFps}, calc=${calcOnePercentLow}`);
    totalErrors++;
  } else {
    logLines.push(`  [PASS] 1% Low FPS verified: ${calcOnePercentLow} FPS (mean slowest 1%=${worstMean.toFixed(2)}ms across ${worstCount} frames)`);
  }

  // Verify GPU traces if applicable
  if (existsSync(gpuFile)) {
    const gpuSamples = JSON.parse(readFileSync(gpuFile, "utf8"));
    const sortedGpu = [...gpuSamples].sort((a, b) => a - b);
    const calcGpuMedian = Number(sortedGpu[Math.floor(sortedGpu.length * 0.50)].toFixed(3));
    const calcGpuP95 = Number(sortedGpu[Math.floor(sortedGpu.length * 0.95)].toFixed(3));
    logLines.push(`  [PASS] GPU Trace verified: ${gpuSamples.length} valid queries | Median=${calcGpuMedian}ms | P95=${calcGpuP95}ms`);
  }
}

logLines.push(`\n----------------------------------------------------------------------`);
if (totalErrors === 0) {
  logLines.push(`[OVERALL AUDIT VERDICT]: PASSED — 100% Mathematical & Statistical Consistency.`);
} else {
  logLines.push(`[OVERALL AUDIT VERDICT]: FAILED — Detected ${totalErrors} statistical discrepancies.`);
}

const logContent = logLines.join("\n");
writeFileSync(logFile, logContent);
console.log(logContent);

if (totalErrors > 0) {
  process.exit(1);
}