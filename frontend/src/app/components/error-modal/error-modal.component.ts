import { Component, inject, input, output, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-error-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './error-modal.component.html',
})

export class ErrorModal{
    message = input<string | null>(null);
    closed = output<void>();
    private timer?: ReturnType<typeof setTimeout>;

    constructor() {
        effect(() => {
        const msg = this.message();
        clearTimeout(this.timer);

        if (msg) {
            this.timer = setTimeout(() => this.closed.emit(), 4000);
        }
        });
    }

}
