// riichi-rs(Rust → WASM) 엔진을 브라우저에서 직접 불러온다.
// npm 패키지(riichi-rs-bundlers)는 번들러가 .wasm 을 ES 모듈로 다뤄 주길 기대하지만, Next(Turbopack)와
// Cloudflare 배포에서는 그 경로가 불안정해서, 자바스크립트 접착 코드(riichi_rs_bg.js)만 가져오고
// .wasm 은 public/riichi_rs_bg.wasm(postinstall 이 패키지에서 복사)을 fetch 로 받아 직접 붙인다.
// calc 래퍼는 패키지의 riichi_rs_bundlers.js 를 그대로 옮긴 것이다.
import * as glue from "riichi-rs-bundlers/riichi_rs_bg.js";

const DEFAULTS = {
  dora: [],
  aka_count: 0,
  first_take: false,
  riichi: false,
  ippatsu: false,
  double_riichi: false,
  after_kan: false,
  tile_discarded_by_someone: -1,
  bakaze: 29,
  jikaze: 29,
  allow_aka: true,
  allow_kuitan: true,
  with_kiriage: false,
  disabled_yaku: [],
  local_yaku_enabled: [],
  all_local_yaku_enabled: false,
  allow_double_yakuman: false,
  last_tile: false,
};

type RawInput = { open_part: unknown[]; closed_part: number[]; calc_hairi?: boolean; options?: Record<string, unknown> };
type RawResult = { Ok?: { yaku: [number, number][] | Record<number, number> } & Record<string, unknown>; Err?: string };

export async function loadRiichi() {
  const imports = { "./riichi_rs_bg.js": glue as unknown as WebAssembly.ModuleImports };
  const res = await fetch("/riichi_rs_bg.wasm");
  const { instance } = await WebAssembly.instantiate(await res.arrayBuffer(), imports);
  const exports = instance.exports as WebAssembly.Exports & { __wbindgen_start?: () => void };
  (glue as unknown as { __wbg_set_wasm: (w: unknown) => void }).__wbg_set_wasm(exports);
  exports.__wbindgen_start?.();

  const calc = (val: RawInput) => {
    const input = { open_part: val.open_part, closed_part: val.closed_part, calc_hairi: val.calc_hairi ?? false, options: { ...DEFAULTS, ...val.options } };
    const result = (glue as unknown as { calc: (i: unknown) => RawResult }).calc(input);
    if (result.Ok) {
      const ok = result.Ok;
      ok.yaku = (ok.yaku as [number, number][]).reduce<Record<number, number>>((acc, [k, v]) => ((acc[k] = v), acc), {});
      return ok;
    }
    throw new Error(result.Err);
  };
  return { calc };
}
