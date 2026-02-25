import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * SharedModule: Componentes visuais reutilizáveis (botões, modais, pipes).
 * Sem regras de negócio ou dependências de serviços específicos.
 */
@NgModule({
  declarations: [],
  imports: [CommonModule],
  exports: [CommonModule],
})
export class SharedModule {}
