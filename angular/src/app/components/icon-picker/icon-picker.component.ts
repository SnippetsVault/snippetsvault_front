import { Component, EventEmitter, Input, Output, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../pipe/translate.pipe';

export interface IconOption {
  name: string;
  icon: string;
}

export interface ColorOption {
  name: string;
  value: string;
  hex: string;
}

export const VAULT_ICONS: IconOption[] = [
  // General & Security
  { name: 'safe', icon: 'mdi-safe-square-outline' },
  { name: 'lock', icon: 'mdi-lock-outline' },
  { name: 'shield', icon: 'mdi-shield-outline' },
  { name: 'key', icon: 'mdi-key-outline' },
  { name: 'fingerprint', icon: 'mdi-fingerprint' },
  { name: 'face-id', icon: 'mdi-face-recognition' },
  { name: 'vpn', icon: 'mdi-vpn' },

  // Documents & Folders
  { name: 'folder', icon: 'mdi-folder-outline' },
  { name: 'file', icon: 'mdi-file-outline' },
  { name: 'document', icon: 'mdi-file-document-outline' },
  { name: 'folder-open', icon: 'mdi-folder-open-outline' },
  { name: 'archive', icon: 'mdi-archive-outline' },
  { name: 'clipboard', icon: 'mdi-clipboard-outline' },
  { name: 'note', icon: 'mdi-note-outline' },

  // Business & Finance
  { name: 'briefcase', icon: 'mdi-briefcase-outline' },
  { name: 'bank', icon: 'mdi-bank-outline' },
  { name: 'credit-card', icon: 'mdi-credit-card-outline' },
  { name: 'wallet', icon: 'mdi-wallet-outline' },
  { name: 'cash', icon: 'mdi-cash' },
  { name: 'finance', icon: 'mdi-finance' },
  { name: 'calculator', icon: 'mdi-calculator-variant-outline' },

  // Technology & Dev
  { name: 'code', icon: 'mdi-code-tags' },
  { name: 'terminal', icon: 'mdi-console-line' },
  { name: 'database', icon: 'mdi-database-outline' },
  { name: 'server', icon: 'mdi-server-outline' },
  { name: 'cloud', icon: 'mdi-cloud-outline' },
  { name: 'desktop', icon: 'mdi-monitor' },
  { name: 'laptop', icon: 'mdi-laptop' },
  { name: 'phone', icon: 'mdi-cellphone' },
  { name: 'tablet', icon: 'mdi-tablet' },
  { name: 'chip', icon: 'mdi-chip' },
  { name: 'keyboard', icon: 'mdi-keyboard-outline' },
  { name: 'mouse', icon: 'mdi-mouse-variant' },
  { name: 'bug', icon: 'mdi-bug-outline' },
  { name: 'git', icon: 'mdi-git' },

  // Communication
  { name: 'email', icon: 'mdi-email-outline' },
  { name: 'chat', icon: 'mdi-message-outline' },
  { name: 'forum', icon: 'mdi-forum-outline' },
  { name: 'comment', icon: 'mdi-comment-outline' },
  { name: 'at', icon: 'mdi-at' },
  { name: 'inbox', icon: 'mdi-inbox-outline' },
  { name: 'broadcast', icon: 'mdi-broadcast' },

  // System & Settings
  { name: 'cog', icon: 'mdi-cog-outline' },
  { name: 'wrench', icon: 'mdi-wrench-outline' },
  { name: 'toolbox', icon: 'mdi-toolbox-outline' },
  { name: 'alert', icon: 'mdi-alert-circle-outline' },
  { name: 'bell', icon: 'mdi-bell-outline' },
  { name: 'help', icon: 'mdi-help-circle-outline' },
  { name: 'information', icon: 'mdi-information-outline' },

  // Media & Playback
  { name: 'image', icon: 'mdi-image-outline' },
  { name: 'music', icon: 'mdi-music-note-outline' },
  { name: 'video', icon: 'mdi-video-outline' },
  { name: 'camera', icon: 'mdi-camera-outline' },
  { name: 'headphones', icon: 'mdi-headphones' },
  { name: 'volume', icon: 'mdi-volume-high' },
  { name: 'play', icon: 'mdi-play-circle-outline' },
  { name: 'pause', icon: 'mdi-pause-circle-outline' },
  { name: 'microphone', icon: 'mdi-microphone-outline' },

  // Objects & Tools
  { name: 'lightbulb', icon: 'mdi-lightbulb-outline' },
  { name: 'flashlight', icon: 'mdi-flashlight' },
  { name: 'book', icon: 'mdi-book-outline' },
  { name: 'bookmark', icon: 'mdi-bookmark-outline' },
  { name: 'calendar', icon: 'mdi-calendar-outline' },
  { name: 'clock', icon: 'mdi-clock-outline' },
  { name: 'timer', icon: 'mdi-timer-outline' },
  { name: 'compass', icon: 'mdi-compass-outline' },
  { name: 'map', icon: 'mdi-map-marker-outline' },
  { name: 'pin', icon: 'mdi-pin-outline' },
  { name: 'tag', icon: 'mdi-tag-outline' },
  { name: 'glasses', icon: 'mdi-glasses' },
  { name: 'pencil', icon: 'mdi-pencil-outline' },
  { name: 'brush', icon: 'mdi-brush' },
  { name: 'palette', icon: 'mdi-palette-outline' },
  { name: 'flask', icon: 'mdi-flask-outline' },
  { name: 'test-tube', icon: 'mdi-test-tube' },

  // Transport & Travel
  { name: 'car', icon: 'mdi-car-outline' },
  { name: 'airplane', icon: 'mdi-airplane' },
  { name: 'rocket', icon: 'mdi-rocket-launch-outline' },
  { name: 'truck', icon: 'mdi-truck-outline' },
  { name: 'train', icon: 'mdi-train' },
  { name: 'bicycle', icon: 'mdi-bicycle' },
  { name: 'walk', icon: 'mdi-walk' },

  // Shopping & Commerce
  { name: 'shopping', icon: 'mdi-shopping-outline' },
  { name: 'cart', icon: 'mdi-cart-outline' },
  { name: 'basket', icon: 'mdi-basket-outline' },
  { name: 'store', icon: 'mdi-store-outline' },
  { name: 'tag-multiple', icon: 'mdi-tag-multiple-outline' },
  { name: 'barcode', icon: 'mdi-barcode' },
  { name: 'qrcode', icon: 'mdi-qrcode' },

  // Misc & Shapes
  { name: 'star', icon: 'mdi-star-outline' },
  { name: 'heart', icon: 'mdi-heart-outline' },
  { name: 'crown', icon: 'mdi-crown-outline' },
  { name: 'diamond', icon: 'mdi-diamond-outline' },
  { name: 'trophy', icon: 'mdi-trophy-outline' },
  { name: 'medal', icon: 'mdi-medal-outline' },
  { name: 'fire', icon: 'mdi-fire' },
  { name: 'lightning', icon: 'mdi-flash-outline' },
  { name: 'gift', icon: 'mdi-gift-outline' },
  { name: 'cake', icon: 'mdi-cake-variant-outline' },
  { name: 'cup', icon: 'mdi-coffee-outline' },
  { name: 'food', icon: 'mdi-food-fork-drink' },
  { name: 'leaf', icon: 'mdi-leaf' },
  { name: 'tree', icon: 'mdi-pine-tree' },
  { name: 'flower', icon: 'mdi-flower-outline' },
  { name: 'paw', icon: 'mdi-paw' },
  { name: 'ghost', icon: 'mdi-ghost-outline' },
  { name: 'robot', icon: 'mdi-robot-happy-outline' },
  { name: 'skull', icon: 'mdi-skull-outline' },
  { name: 'link', icon: 'mdi-link-variant' },
  { name: 'attachment', icon: 'mdi-paperclip' },
  { name: 'share', icon: 'mdi-share-variant-outline' },
  { name: 'upload', icon: 'mdi-upload-outline' },
  { name: 'download', icon: 'mdi-download-outline' },
  { name: 'refresh', icon: 'mdi-refresh' },
  { name: 'power', icon: 'mdi-power' },
  { name: 'logout', icon: 'mdi-logout-variant' },
  { name: 'login', icon: 'mdi-login-variant' },
  { name: 'shape', icon: 'mdi-shape-outline' },
  { name: 'vector', icon: 'mdi-vector-square' },
];

export const VAULT_COLORS: ColorOption[] = [
  // Row 1
  { name: 'blue', value: 'blue', hex: '#3B82F6' },
  { name: 'sky', value: 'sky', hex: '#0EA5E9' },
  { name: 'cyan', value: 'cyan', hex: '#06B6D4' },
  { name: 'teal', value: 'teal', hex: '#14B8A6' },
  { name: 'emerald', value: 'emerald', hex: '#10B981' },
  { name: 'green', value: 'green', hex: '#22C55E' },
  { name: 'lime', value: 'lime', hex: '#84CC16' },
  // Row 2
  { name: 'yellow', value: 'yellow', hex: '#EAB308' },
  { name: 'amber', value: 'amber', hex: '#F59E0B' },
  { name: 'orange', value: 'orange', hex: '#F97316' },
  { name: 'red', value: 'red', hex: '#EF4444' },
  { name: 'rose', value: 'rose', hex: '#F43F5E' },
  { name: 'purple', value: 'purple', hex: '#A855F7' },
  { name: 'indigo', value: 'indigo', hex: '#6366F1' },
];

export const TEAM_ICONS: IconOption[] = [
  { name: 'team', icon: 'mdi-account-group-outline' },
  ...VAULT_ICONS.filter(i => i.icon !== 'mdi-safe-square-outline')
];

@Component({
  selector: 'app-icon-picker',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  templateUrl: './icon-picker.component.html',
})
export class IconPickerComponent {
  @Input() selectedIcon: string = 'mdi-safe-square-outline';
  @Input() selectedColor: string = 'blue';
  @Input() type: 'vault' | 'team' = 'vault';
  @Output() iconChange = new EventEmitter<string>();
  @Output() colorChange = new EventEmitter<string>();

  icons = VAULT_ICONS;
  colors = VAULT_COLORS;
  isDropdownOpen = false;

  constructor(private elementRef: ElementRef) { }

  ngOnChanges(): void {
    if (this.type === 'team') {
      this.icons = TEAM_ICONS;
    } else {
      this.icons = VAULT_ICONS;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isDropdownOpen = false;
    }
  }

  toggleDropdown(event: Event): void {
    event.stopPropagation();
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  selectIcon(icon: string): void {
    this.selectedIcon = icon;
    this.iconChange.emit(icon);
  }

  selectColor(color: string): void {
    this.selectedColor = color;
    this.colorChange.emit(color);
  }

  getSelectedColorHex(): string {
    const color = this.colors.find(c => c.value === this.selectedColor);
    return color?.hex || '#3B82F6';
  }

  getPreviewBgStyle(): { [key: string]: string } {
    const hex = this.getSelectedColorHex();
    return {
      'background-color': `${hex}20`,
      'color': hex
    };
  }

  getColorButtonStyle(colorHex: string): { [key: string]: string } {
    return {
      'background-color': colorHex
    };
  }

  isIconSelected(icon: string): boolean {
    return this.selectedIcon === icon;
  }

  isColorSelected(colorValue: string): boolean {
    return this.selectedColor === colorValue;
  }

  getIconBgStyle(): { [key: string]: string } {
    const hex = this.getSelectedColorHex();
    return {
      'background-color': `${hex}20`,
      'color': hex
    };
  }
}
