import {HttpErrorResponse, HttpInterceptorFn, HttpResponse} from '@angular/common/http';
import {inject} from '@angular/core';
import {tap} from 'rxjs/operators';
import {ResponseService} from '../services/response.service';
import {NotificationVariant} from '../services/notification.service';
import {environment} from '../../environments/environment';
import {FORM_ERROR_CONTEXT} from '../models/form.model';

const isBackendRequest = (url: string) => url.startsWith(environment.backendBaseUrl);
const isI18nRequest = (url: string) => url.includes('/i18n/');

export const responseInterceptor: HttpInterceptorFn = (req, next) => {
  if (!isBackendRequest(req.url) || isI18nRequest(req.url)) {
    return next(req);
  }

  const responseService = inject(ResponseService);
  const formErrorKey = req.context.get(FORM_ERROR_CONTEXT);
  if (formErrorKey) {
    responseService.clearFormStatus(formErrorKey);
  }

  return next(req).pipe(
    tap({
      next: (event) => {
        if (event instanceof HttpResponse) {
          const payload: any = event.body;
          const type = payload?.type;
          const isVariant = type === 'success' || type === 'info' || type === 'warning' || type === 'error';

          if (formErrorKey) {
            responseService.clearFormError(formErrorKey);

            if (isVariant) {
              if (type === 'success') {
                responseService.setFormStatus(formErrorKey, 'success');
              }

              responseService.notify(payload, undefined, type);
            } else if (type === 'none') {
              if (payload?.token) {
                responseService.setFormStatus(formErrorKey, 'success');
              }
            }
          } else if (isVariant) {
            responseService.notify(payload, undefined, type);
          }
        }
      },
      error: (error: HttpErrorResponse) => {
        const payload: any = error.error;
        if (formErrorKey) {
          responseService.setFormStatus(formErrorKey, 'error');
          responseService.setFormError(formErrorKey, payload, 'general.notifications.defaults.error');
          return;
        }

        const type = payload?.type;
        if (type === 'error') {
           responseService.notify(payload, 'general.notifications.defaults.error', 'error');
        }
      },
    })
  );
};
