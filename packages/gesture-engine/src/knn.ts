import type { NormalizedLandmark } from '@pokemotion/contracts';
import type { HandPoseClass } from './index';

export interface LabeledGestureExample {
  readonly sessionId: string;
  readonly label: HandPoseClass;
  readonly features: readonly number[];
}

export interface SerializedKnnModel {
  readonly schemaVersion: 1;
  readonly modelType: 'knn-euclidean';
  readonly k: number;
  readonly featureDim: number;
  readonly examples: readonly LabeledGestureExample[];
}

export function extractNormalizedFeatureVector(landmarks: readonly NormalizedLandmark[]): number[] {
  if (landmarks.length < 21) return [];
  const wrist = landmarks[0]!;
  const middleMcp = landmarks[9]!;
  const scale = Math.max(0.04, Math.hypot(middleMcp.x - wrist.x, middleMcp.y - wrist.y));
  const vec: number[] = [];
  for (const lm of landmarks.slice(0, 21)) {
    vec.push((lm.x - wrist.x) / scale, (lm.y - wrist.y) / scale);
  }
  return vec;
}

export class KnnGestureModel {
  constructor(
    private readonly k: number,
    private readonly examples: readonly LabeledGestureExample[],
  ) {}

  static trainWithGate(
    examples: readonly LabeledGestureExample[],
    k = 3,
    minPerClass = 5,
  ): KnnGestureModel {
    const counts = new Map<HandPoseClass, number>();
    for (const ex of examples) {
      counts.set(ex.label, (counts.get(ex.label) ?? 0) + 1);
    }
    for (const [label, count] of counts.entries()) {
      if (count < minPerClass) {
        throw new Error(
          `Insufficient samples for class "${label}": got ${count}, need ${minPerClass}`,
        );
      }
    }
    if (examples.length === 0) {
      throw new Error('Cannot train KnnGestureModel with empty dataset');
    }
    return new KnnGestureModel(k, examples);
  }

  static fromJson(jsonText: string): KnnGestureModel {
    const parsed = JSON.parse(jsonText) as Partial<SerializedKnnModel>;
    if (
      parsed.schemaVersion !== 1 ||
      parsed.modelType !== 'knn-euclidean' ||
      !Array.isArray(parsed.examples) ||
      parsed.examples.length === 0
    ) {
      throw new Error('Invalid or incompatible KnnGestureModel JSON');
    }
    return new KnnGestureModel(parsed.k ?? 3, parsed.examples);
  }

  toJson(): string {
    const payload: SerializedKnnModel = {
      schemaVersion: 1,
      modelType: 'knn-euclidean',
      k: this.k,
      featureDim: this.examples[0]?.features.length ?? 42,
      examples: this.examples,
    };
    return JSON.stringify(payload, null, 2);
  }

  predict(features: readonly number[]): { label: HandPoseClass; confidence: number } {
    const ranked = this.examples
      .map((ex) => {
        let sumSq = 0;
        for (let i = 0; i < features.length; i++) {
          const d = (features[i] ?? 0) - (ex.features[i] ?? 0);
          sumSq += d * d;
        }
        return { label: ex.label, dist: Math.sqrt(sumSq) };
      })
      .sort((a, b) => a.dist - b.dist)
      .slice(0, this.k);

    const votes = new Map<HandPoseClass, number>();
    for (const r of ranked) {
      votes.set(r.label, (votes.get(r.label) ?? 0) + 1);
    }

    let bestLabel: HandPoseClass = 'neutral';
    let bestVotes = -1;
    for (const [label, v] of votes.entries()) {
      if (v > bestVotes) {
        bestVotes = v;
        bestLabel = label;
      }
    }

    return {
      label: bestLabel,
      confidence: ranked.length > 0 ? bestVotes / ranked.length : 0,
    };
  }
}
