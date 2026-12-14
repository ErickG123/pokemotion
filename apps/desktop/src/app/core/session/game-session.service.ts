import { Injectable, signal } from '@angular/core';
import {
  type PokemonCatalogEntry,
  STARTER_CATALOG,
  findPokemonByNationalId,
} from '@pokemotion/pokemon-domain';

export interface SessionState {
  readonly selectedStarter: PokemonCatalogEntry;
  readonly seed: number;
  readonly started: boolean;
}

@Injectable({ providedIn: 'root' })
export class GameSessionService {
  private readonly stateSignal = signal<SessionState>({
    selectedStarter: STARTER_CATALOG[0]!,
    seed: 20261214,
    started: false,
  });

  readonly state = this.stateSignal.asReadonly();

  selectStarter(nationalId: number): void {
    const found = findPokemonByNationalId(nationalId);
    if (!found) return;
    this.stateSignal.update((s) => ({
      ...s,
      selectedStarter: found,
      started: true,
    }));
  }
}
