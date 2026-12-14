export type HudPresentationProfile = 'minimal' | 'contextual' | 'complete' | 'debug';

export interface HudModuleVisibility {
  readonly showMissionCard: boolean;
  readonly showMinimapControls: boolean;
  readonly showInputStatusPill: boolean;
  readonly showQuickMenuPill: boolean;
  readonly showDebugTelemetry: boolean;
}

export const HUD_PROFILE_ORDER: readonly HudPresentationProfile[] = [
  'minimal',
  'contextual',
  'complete',
  'debug',
];

export const HUD_PROFILE_LABELS: Readonly<
  Record<HudPresentationProfile, { readonly pt: string; readonly en: string }>
> = {
  minimal: { pt: 'Minimalista', en: 'Minimal' },
  contextual: { pt: 'Contextual', en: 'Contextual' },
  complete: { pt: 'Completa', en: 'Complete' },
  debug: { pt: 'Debug', en: 'Debug' },
};

export function resolveHudVisibility(
  profile: HudPresentationProfile,
  inCombat: boolean,
): HudModuleVisibility {
  if (profile === 'minimal') {
    return {
      showMissionCard: false,
      showMinimapControls: false,
      showInputStatusPill: false,
      showQuickMenuPill: false,
      showDebugTelemetry: false,
    };
  }
  if (profile === 'contextual') {
    return {
      showMissionCard: !inCombat,
      showMinimapControls: true,
      showInputStatusPill: true,
      showQuickMenuPill: true,
      showDebugTelemetry: false,
    };
  }
  if (profile === 'complete') {
    return {
      showMissionCard: true,
      showMinimapControls: true,
      showInputStatusPill: true,
      showQuickMenuPill: true,
      showDebugTelemetry: false,
    };
  }
  return {
    showMissionCard: true,
    showMinimapControls: true,
    showInputStatusPill: true,
    showQuickMenuPill: true,
    showDebugTelemetry: true,
  };
}
