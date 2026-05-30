import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <div class="card">
      <h1>{{ greeting }}</h1>
    </div>
  `,
  styles: [`
    :host {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f5f5f5;
    }
    .card {
      text-align: center;
      padding: 3rem 4rem;
      border-radius: 12px;
      background: white;
      box-shadow: 0 4px 24px rgba(0,0,0,0.08);
    }
    .card h1 {
      margin: 0;
      font-size: 2rem;
      font-weight: 600;
      color: #1a1a1a;
    }
  `]
})
export class App {
  greeting = '¡Hola! Bienvenido a Saldare';
}
