import { isDevMode } from '@angular/core';
import { provideTransloco } from '@jsverse/transloco';
import { TranslocoHttpLoader } from './transloco-http.loader';

export function providePokemotionI18n() {
  return provideTransloco({
    config: {
      availableLangs: ['pt-BR', 'en'],
      defaultLang: 'pt-BR',
      reRenderOnLangChange: true,
      prodMode: !isDevMode(),
    },
    loader: TranslocoHttpLoader,
  });
}
