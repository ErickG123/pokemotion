import { Injectable, signal } from '@angular/core';

export type GestureTrainingStatus =
  'not_practiced' | 'in_training' | 'validated' | 'needs_recalibration';

export interface GestureProgressRecord {
  readonly gestureId: string;
  readonly consulted: boolean;
  readonly attempts: number;
  readonly validRecognitions: number;
  readonly commandsExecuted: number;
  readonly status: GestureTrainingStatus;
}

const STORAGE_KEY = 'pokemotion.training_progress.v1';

@Injectable({ providedIn: 'root' })
export class TrainingProgressService {
  private readonly recordsSignal = signal<Record<string, GestureProgressRecord>>(this.load());

  readonly records = this.recordsSignal.asReadonly();

  getFor(gestureId: string): GestureProgressRecord {
    return (
      this.recordsSignal()[gestureId] ?? {
        gestureId,
        consulted: false,
        attempts: 0,
        validRecognitions: 0,
        commandsExecuted: 0,
        status: 'not_practiced',
      }
    );
  }

  markConsulted(gestureId: string): void {
    const prev = this.getFor(gestureId);
    this.updateRecord({ ...prev, consulted: true });
  }

  recordAttempt(gestureId: string, succeeded: boolean): void {
    const prev = this.getFor(gestureId);
    const validRecognitions = prev.validRecognitions + (succeeded ? 1 : 0);
    const commandsExecuted = prev.commandsExecuted + (succeeded ? 1 : 0);
    const status: GestureTrainingStatus = validRecognitions >= 2 ? 'validated' : 'in_training';

    this.updateRecord({
      ...prev,
      consulted: true,
      attempts: prev.attempts + 1,
      validRecognitions,
      commandsExecuted,
      status,
    });
  }

  resetAll(): void {
    this.recordsSignal.set({});
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  private updateRecord(rec: GestureProgressRecord): void {
    this.recordsSignal.update((map) => {
      const next = { ...map, [rec.gestureId]: rec };
      if (typeof localStorage !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota errors
        }
      }
      return next;
    });
  }

  private load(): Record<string, GestureProgressRecord> {
    if (typeof localStorage === 'undefined') return {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, GestureProgressRecord>) : {};
    } catch {
      return {};
    }
  }
}
