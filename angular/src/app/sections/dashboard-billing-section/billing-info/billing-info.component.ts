import { Component, Input } from '@angular/core';
import { ModalComponent } from '../../../components/modal/modal.component';
import { ButtonComponent } from '../../../components/button/button.component';
import { CardComponent } from '../../../components/card/card.component';

@Component({
  selector: 'app-billing-info',
  imports: [
    ModalComponent,
    ButtonComponent,
    CardComponent
  ],
  templateUrl: './billing-info.component.html',
})
export class BillingInfoComponent {
  @Input() loading: boolean = false;
  isOpen = false;

  openModal() {
    this.isOpen = true;
  }

  closeModal() {
    this.isOpen = false;
  }

  handleSave() {
    // Handle save logic here
    console.log("Saving changes...");
    this.closeModal();
  };
}
