import { Injectable, inject, signal } from '@angular/core';
import { type SaveSnapshot } from '@pokemotion/contracts';
import { type SaveSlotSummary } from '../platform/platform.model';
import { PlatformService } from '../platform/platform.service';

@Injectable({ providedIn: 'root' })
export class SaveService {
  private readonly platform = inject(PlatformService);
  private readonly hasSaveSignal = signal<boolean>(this.checkInitialWebSave());
  private readonly lastErrorSignal = signal<string | null>(null);

  readonly hasSave = this.hasSaveSignal.asReadonly();
  readonly lastError = this.lastErrorSignal.asReadonly();

  async refreshAvailability(): Promise<SaveSlotSummary[]> {
    try {
      const slots = await this.platform.listGameSlots();
      this.hasSaveSignal.set(slots.length > 0);
      this.lastErrorSignal.set(null);
      return slots;
    } catch (error) {
      this.lastErrorSignal.set(error instanceof Error ? error.message : 'failed_to_list_saves');
      throw error;
    }
  }

  async saveSlot(slotId: string, snapshot: SaveSnapshot): Promise<void> {
    const payloadJson = JSON.stringify(snapshot);
    await this.platform.saveGameSlot(slotId, snapshot.schemaVersion, payloadJson);
    this.hasSaveSignal.set(true);
    this.lastErrorSignal.set(null);
  }

  async loadSlot(slotId: string): Promise<SaveSnapshot | null> {
    const record = await this.platform.loadGameSlot(slotId);
    if (!record) {
      return null;
    }
    return JSON.parse(record.payloadJson) as SaveSnapshot;
  }

  async deleteSlot(slotId: string): Promise<boolean> {
    const deleted = await this.platform.deleteGameSlot(slotId);
    await this.refreshAvailability();
    return deleted;
  }

  private checkInitialWebSave(): boolean {
    if (this.platform.isTauriDesktop() || typeof localStorage === 'undefined') {
      return false;
    }
    return localStorage.getItem('pokemotion.web_save.slot-1') !== null;
  }
}
