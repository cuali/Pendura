<template>
  <ion-page>
    <ion-header>
      <ion-toolbar class="royal-toolbar">
        <ion-title>Operações para {{ active.nick }} na {{ active.name }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding-vertical">
      <ion-list inset>
        <ion-item
          v-for="(operation, index) in mine"
          :key="index"
          button
          :href="operationHref(operation)"
        >
          <ion-label>
            <div class="row-top">
              <span class="date">{{ formatDateTime(operation.ts) }}</span>
              <ion-icon :icon="cardOutline" aria-hidden="true" />
            </div>
            <div class="row-bottom">
              <span class="from">{{ operation.from }}</span>
              <span class="amount">{{ formatCurrency(operation.amount / 100) }}</span>
              <span class="to">{{ operation.to }}</span>
            </div>
          </ion-label>
        </ion-item>
        <ion-item v-if="mine.length === 0">
          <ion-label class="ion-text-wrap">
            Não foram encontradas operações para {{ active.nick }} na {{ active.name }}
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonTitle,
  IonToolbar
} from '@ionic/vue'
import { cardOutline } from 'ionicons/icons'
import { active, mine } from '@/stores/pendura'
import { formatCurrency, formatDateTime } from '@/utils/format'
import type { Operation } from '@/services/types'

// TODO: the operation detail page is still missing. The link is kept from the
// legacy app as a reminder; it currently falls back to the balance tab.
const operationHref = (operation: Operation): string => `/tabs/operations/${encodeURIComponent(operation.tid)}`
</script>

<style scoped>
.row-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.date {
  color: var(--ion-color-medium);
  font-size: 0.85rem;
}
.row-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 4px;
}
.from {
  color: var(--ion-color-success);
  flex: 1;
}
.amount {
  font-weight: 600;
}
.to {
  color: var(--ion-color-warning-shade);
  flex: 1;
  text-align: right;
}
</style>
