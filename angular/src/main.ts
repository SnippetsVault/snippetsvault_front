import {bootstrapApplication} from '@angular/platform-browser';
import {registerLocaleData} from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import localeEn from '@angular/common/locales/en';
import {appConfig} from './app/app.config';
import {AppComponent} from './app/app.component';
import {register as registerSwiperElements} from 'swiper/element/bundle';

registerSwiperElements();
registerLocaleData(localeFr);
registerLocaleData(localeEn);

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
