import {HttpContextToken} from '@angular/common/http';

export const FORM_ERROR_CONTEXT = new HttpContextToken<string | null>(() => null);
