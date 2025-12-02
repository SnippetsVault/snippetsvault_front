import {HttpErrorResponse, HttpInterceptorFn, HttpResponse} from '@angular/common/http';
import {inject} from '@angular/core';
import {tap} from 'rxjs/operators';
import {ResponseService} from '../services/response.service';
import {environment} from '../../environments/environment';
import {FORM_ERROR_CONTEXT} from '../models/http-context-tokens';

const isBackendRequest = (url: string) => url.startsWith(environment.backendBaseUrl);
const isJsonResponse = (event: HttpResponse<unknown>) =>
  event.headers.get('content-type')?.includes('application/json');
const isI18nRequest = (url: string) => url.includes('/i18n/');

export const responseInterceptor: HttpInterceptorFn = (req, next) => {
  if (!isBackendRequest(req.url) || isI18nRequest(req.url)) {
    return next(req);
  }

  const responseService = inject(ResponseService);
  const formErrorKey = req.context.get(FORM_ERROR_CONTEXT);

  return next(req).pipe(
    tap({
      next: (event) => {
        if (event instanceof HttpResponse) {
          if (formErrorKey) {
            responseService.clearFormError(formErrorKey);
          }
        }
        if (event instanceof HttpResponse && isJsonResponse(event)) {
          const body: any = event.body;
          if (body && (body.message || body.message_key)) {
            responseService.notifySuccess(body, 'general.notifications.defaults.success');
          }
        }
      },
      error: (error: HttpErrorResponse) => {
        const payload: any = error.error;
        if (formErrorKey) {
          responseService.setFormError(formErrorKey, payload, 'general.notifications.defaults.error');
          return;
        }
        if (payload && typeof payload === 'object' && (payload.message || payload.message_key)) {
          responseService.notifyError(payload, 'general.notifications.defaults.error');
          return;
        }
        responseService.notifyError(error, 'general.notifications.defaults.error');
      },
    })
  );
};
