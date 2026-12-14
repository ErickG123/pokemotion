import { describe, expect, it, beforeEach } from 'vitest';
import { PlatformService } from './platform.service';

describe('PlatformService', () => {
  let service: PlatformService;

  beforeEach(() => {
    service = new PlatformService();
    if (typeof localStorage !== 'undefined') {
      localStorage.clear();
    }
  });

  it('detects web runtime when __TAURI_INTERNALS__ is absent', () => {
    expect(service.isTauriDesktop()).toBe(false);
  });

  it('saves, lists, loads and deletes slots via Web adapter', async () => {
    const saved = await service.saveGameSlot('slot-1', 1, '{"schemaVersion":1}');
    expect(saved.slotId).toBe('slot-1');

    const slots = await service.listGameSlots();
    expect(slots.some((s) => s.slotId === 'slot-1')).toBe(true);

    const loaded = await service.loadGameSlot('slot-1');
    expect(loaded?.payloadJson).toBe('{"schemaVersion":1}');

    const deleted = await service.deleteGameSlot('slot-1');
    expect(deleted).toBe(true);
    expect(await service.loadGameSlot('slot-1')).toBeNull();
  });

  it('persists and loads preferences via Web adapter', async () => {
    await service.savePreference('settings.v1', '{"language":"pt-BR"}');
    const loaded = await service.loadPreference('settings.v1');
    expect(loaded).toBe('{"language":"pt-BR"}');
  });
});
