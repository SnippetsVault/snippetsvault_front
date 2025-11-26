import {CommonModule} from '@angular/common';
import {Component} from '@angular/core';
import {CheckboxComponent} from '../../input/checkbox.component';


@Component({
  selector: 'app-checkbox-components',
  imports: [CommonModule, CheckboxComponent],
  templateUrl: './checkbox-components.component.html',
  styles: ``
})
export class CheckboxComponentsComponent {

  isChecked = false;
  isCheckedTwo = true;
  isCheckedDisabled = false;
}
