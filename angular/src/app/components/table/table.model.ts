import { TemplateRef } from '@angular/core';

export interface BadgeConfig {
  [key: string]: {
    label: string;
    color: 'green' | 'yellow' | 'red' | 'blue' | 'gray' | 'purple';
  };
}

export interface TableColumn {
  header: string;
  field: string;
  type?: 'text' | 'date' | 'datetime' | 'template' | 'badge';
  template?: TemplateRef<any>;
  className?: string;
  isMain?: boolean;
  translationPrefix?: string;
  badgeConfig?: BadgeConfig;
}

export interface TableAction {
  label: string;
  icon?: string;
  link?: (row: any) => any[];
  click?: (row: any) => void;
}
