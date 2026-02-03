import { Component } from '@angular/core';
import {ModalComponent} from '../../../components/modal/modal.component';
import {ButtonComponent} from '../../../components/button/button.component';

@Component({
  selector: 'app-billing-info',
  imports: [
    ModalComponent,
    ButtonComponent,
    ModalComponent,
    ButtonComponent,
  ],
  templateUrl: './billing-info.component.html',
})
export class BillingInfoComponent {

  isOpen = false;

  openModal() {
    this.isOpen = true;
  }

  closeModal() {
    this.isOpen = false;
  }

  handleSave ()  {
    // Handle save logic here
    console.log("Saving changes...");
    this.closeModal();
  };
}
