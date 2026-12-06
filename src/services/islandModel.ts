import { scenes } from "../data/postoffice";

interface WordModel {
  index: Map<string, number>;
  rows: Int8Array;
  scales: Float32Array;
  examples: { id: string; vector: Float32Array }[];
}
let ready: Promise<WordModel | null> | undefined;
const dims = 256;
function encode(text: string, model: WordModel): Float32Array {
  const result = new Float32Array(dims);
  const han = text.match(/[\u3400-\u9fff]+/g) ?? [];
  for (const part of han) {
    for (let pos = 0; pos < part.length; ) {
      let length = Math.min(6, part.length - pos);
      let id: number | undefined;
      while (length && id === undefined) {
        id = model.index.get(part.slice(pos, pos + length));
        if (id === undefined) length--;
      }
      if (id !== undefined) {
        const scale = model.scales[id];
        for (let d = 0; d < dims; d++)
          result[d] += model.rows[id * dims + d] * scale;
      }
      pos += length || 1;
    }
  }
  const norm = Math.hypot(...result) || 1;
  return result.map((x) => x / norm);
}

function loadModel() {
  if (!ready)
    ready = (async () => {
      const base = import.meta.env.BASE_URL + "model/";
      const responses = await Promise.all(
        ["tokens.json", "vectors.bin"].map((file) =>
          fetch(base + file, { signal: AbortSignal.timeout(90000) }),
        ),
      );
      if (responses.some((r) => !r.ok)) throw new Error("model unavailable");
      const [words, raw] = await Promise.all([
        responses[0].json() as Promise<string[]>,
        responses[1].arrayBuffer(),
      ]);
      if (raw.byteLength !== words.length * (dims + 4))
        throw new Error("model size mismatch");
      const model: WordModel = {
        index: new Map(words.map((w, i) => [w, i])),
        scales: new Float32Array(raw, 0, words.length),
        rows: new Int8Array(raw, words.length * 4),
        examples: [],
      };
      model.examples = scenes.flatMap((s) =>
        s.examples.map((example) => ({
          id: s.id,
          vector: encode(example, model),
        })),
      );
      return model;
    })().catch(() => {
      ready = undefined;
      return null;
    });
  return ready;
}
export function warmModel() {
  void loadModel();
}
export async function probeScene(text: string) {
  // Keep the same in-flight download for subsequent letters on a slow connection.
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const model = await Promise.race([
    loadModel(),
    new Promise<null>((resolve) => { timeout = setTimeout(() => resolve(null), 750); }),
  ]).finally(() => clearTimeout(timeout));
  if (!model) return { id: "", score: 0, margin: 0, loaded: false };
  const vec = encode(text, model);
  const scores = new Map<string, number>();
  for (const ex of model.examples) {
    let dot = 0;
    for (let d = 0; d < dims; d++) dot += vec[d] * ex.vector[d];
    scores.set(ex.id, Math.max(dot, scores.get(ex.id) ?? -1));
  }
  const [a, b] = [...scores].sort((x, y) => y[1] - x[1]);
  return { id: a[0], score: a[1], margin: a[1] - b[1], loaded: true };
}
