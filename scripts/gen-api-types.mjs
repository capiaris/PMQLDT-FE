import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Sinh src/types/api.d.ts từ OpenAPI JSON.
// Ưu tiên: URL swagger (/docs-json) nếu backend đang chạy; nếu không thì đọc ../PMQLDT-BE/docs/openapi.json.
const backendUrl = process.env.BACKEND_URL ?? 'http://localhost:3000';
const fallback = resolve(process.cwd(), '..', 'PMQLDT-BE', 'docs', 'openapi.json');
const outFile = resolve(process.cwd(), 'src', 'types', 'api.d.ts');

async function loadSpec() {
  try {
    const res = await fetch(`${backendUrl}/docs-json`, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      const spec = await res.json();
      console.log(`[gen:types] Lấy spec từ ${backendUrl}/docs-json`);
      return spec;
    }
  } catch {
    // fall through
  }
  console.log(`[gen:types] Backend không chạy — đọc ${fallback}`);
  return JSON.parse(readFileSync(fallback, 'utf8'));
}

async function main() {
  const spec = await loadSpec();
  const { default: openapiTS, astToString } = await import('openapi-typescript');
  const ast = await openapiTS(spec);
  const output = astToString(ast);
  mkdirSync(resolve(process.cwd(), 'src', 'types'), { recursive: true });
  writeFileSync(
    outFile,
    `// Tự sinh bởi scripts/gen-api-types.mjs — KHÔNG sửa tay.\n${output}`,
  );
  console.log(`[gen:types] Đã ghi ${outFile}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
