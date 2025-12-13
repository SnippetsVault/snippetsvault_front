import {HttpErrorResponse, HttpInterceptorFn, HttpResponse} from '@angular/common/http';
import {inject} from '@angular/core';
import {tap} from 'rxjs/operators';
import {ResponseService} from '../services/response.service';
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
          if (formErrorKey) {
            responseService.clearFormError(formErrorKey);
            responseService.setFormStatus(formErrorKey, 'success');
            responseService.notifySuccess(event.body);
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
      },
    })
  );
};
