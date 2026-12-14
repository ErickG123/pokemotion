import { Injectable, inject, signal } from '@angular/core';
import { invoke } from '@tauri-apps/api/core';
import { type SaveSnapshot } from '@pokemotion/contracts';
import { EnvironmentService } from '../runtime/environment.service';

const WEB_SAVE_KEY = 'pokemotion.web_save.slot-1';

@Injectable({ providedIn: 'root' })
export class SaveService {
  private readonly env = inject(EnvironmentService);
  private readonly hasSaveSignal = signal<boolean>(this.checkInitialWebSave());

  readonly hasSave = this.hasSaveSignal.asReadonly();

  async saveSlot(slotId: string, snapshot: SaveSnapshot): Promise<void> {
    const payloadJson = JSON.stringify(snapshot);
    if (this.env.snapshot().runtime === 'tauri') {
      await invoke('save_game_slot', {
        slotId,
        schemaVersion: snapshot.schemaVersion,
        payloadJson,
      });
    } else if (typeof localStorage !== 'undefined') {
      localStorage.setItem(WEB_SAVE_KEY, payloadJson);
    }
    this.hasSaveSignal.set(true);
  }

  async loadSlot(slotId: string): Promise<SaveSnapshot | null> {
    if (this.env.snapshot().runtime === 'tauri') {
      const record = await invoke<{ payloadJson: string } | null>('load_game_slot', { slotId });
      return record ? (JSON.parse(record.payloadJson) as SaveSnapshot) : null;
    }
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(WEB_SAVE_KEY);
    return raw ? (JSON.parse(raw) as SaveSnapshot) : null;
  }

  private checkInitialWebSave(): boolean {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem(WEB_SAVE_KEY) !== null;
  }
}
