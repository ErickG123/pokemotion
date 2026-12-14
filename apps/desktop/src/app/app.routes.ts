import { type Routes } from '@angular/router';
import { AssetsViewerComponent } from './features/assets-viewer/assets-viewer.component';
import { CalibrationWizardComponent } from './features/calibration/calibration-wizard.component';
import { CreditsComponent } from './features/credits/credits.component';
import { GameShellComponent } from './features/exploration/game-shell.component';
import { GestureLabComponent } from './features/gesture-lab/gesture-lab.component';
import { HomeComponent } from './features/home/home.component';
import { MoveDexComponent } from './features/move-dex/move-dex.component';
import { ObservatoryComponent } from './features/observatory/observatory.component';
import { SettingsComponent } from './features/settings/settings.component';
import { ShellComponent } from './features/shell/shell.component';
import { StarterSelectComponent } from './features/starter-select/starter-select.component';
import { TrainerGuideComponent } from './features/trainer-guide/trainer-guide.component';

export const appRoutes: Routes = [
  {
    path: '',
    component: HomeComponent,
  },
  {
    path: 'starter-select',
    component: StarterSelectComponent,
  },
  {
    path: 'exploration',
    component: GameShellComponent,
  },
  {
    path: 'assets-viewer',
    component: AssetsViewerComponent,
  },
  {
    path: 'settings',
    component: SettingsComponent,
  },
  {
    path: 'calibration',
    component: CalibrationWizardComponent,
  },
  {
    path: 'diagnostics',
    component: ShellComponent,
  },
  {
    path: 'observatory',
    component: ObservatoryComponent,
  },
  {
    path: 'gesture-lab',
    component: GestureLabComponent,
  },
  {
    path: 'guide',
    component: TrainerGuideComponent,
  },
  {
    path: 'move-dex',
    component: MoveDexComponent,
  },
  {
    path: 'credits',
    component: CreditsComponent,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
