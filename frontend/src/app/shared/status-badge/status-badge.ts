import { Component, computed, input } from '@angular/core';
import { OrderStatus } from '../../core/models/order.model';
import { orderStatusLabels, orderStatusTones } from '../../core/utils/order-status';

@Component({
  selector: 'app-status-badge',
  styleUrl: './status-badge.css',
  templateUrl: './status-badge.html',
})
export class StatusBadge {
  status = input.required<OrderStatus>();
  label = computed(() => orderStatusLabels[this.status()]);
  tone = computed(() => orderStatusTones[this.status()]);
}
