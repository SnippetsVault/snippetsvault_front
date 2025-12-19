import {TemplateRef} from '@angular/core';

export interface TableColumn {
  header: string;
  field: string;
  type?: 'text' | 'date' | 'template';
  template?: TemplateRef<any>;
  className?: string;
  isMain?: boolean;
}

export interface TableAction {
  label: string;
  icon?: string;
  link?: (row: any) => any[];
  click?: (row: any) => void;
}
