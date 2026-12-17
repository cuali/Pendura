<template>
  <ion-page>
    <ion-header>
      <ion-toolbar class="royal-toolbar">
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/operations" text="Operações" />
        </ion-buttons>
        <ion-title>Detalhe da operação</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <template v-if="detail">
        <ion-card>
          <ion-card-header>
            <ion-card-title>Resumo</ion-card-title>
          </ion-card-header>
          <ion-card-content class="balance">{{ formatCurrency(detail.total / 100) }}</ion-card-content>
          <ion-list>
            <ion-item lines="none">
              <ion-label>Autor</ion-label>
              <ion-note slot="end">{{ detail.author }}</ion-note>
            </ion-item>
            <ion-item lines="none">
              <ion-label>Data</ion-label>
              <ion-note slot="end">{{ formatDateTime(detail.ts) }}</ion-note>
            </ion-item>
            <ion-item lines="none">
              <ion-label>Identificador</ion-label>
              <ion-note slot="end" class="tid">{{ detail.tid }}</ion-note>
            </ion-item>
          </ion-list>
        </ion-card>

        <ion-card v-if="mineForTid.length > 0">
          <ion-card-header>
            <ion-card-title>Sua operação</ion-card-title>
          </ion-card-header>
          <ion-list>
            <ion-item v-for="(operation, index) in mineForTid" :key="index">
              <ion-label>
                <div class="row-bottom">
                  <span class="from">{{ operation.from }}</span>
                  <span class="amount">{{ formatCurrency(operation.amount / 100) }}</span>
                  <span class="to">{{ operation.to }}</span>
                </div>
              </ion-label>
            </ion-item>
          </ion-list>
        </ion-card>

        <ion-card>
          <ion-card-header>
            <ion-card-title>Lançamentos</ion-card-title>
          </ion-card-header>
          <ion-list>
            <ion-item v-for="(operation, index) in detail.operations" :key="index">
              <ion-label>
                <div class="row-bottom">
                  <span class="from">{{ operation.from }}</span>
                  <span class="amount">{{ formatCurrency(operation.amount / 100) }}</span>
                  <span class="to">{{ operation.to }}</span>
                </div>
              </ion-label>
            </ion-item>
          </ion-list>
        </ion-card>
      </template>

      <ion-card v-else>
        <ion-card-header>
          <ion-card-title>Operação não encontrada</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <p class="ion-margin-bottom">
            Não foi encontrada uma operação<template v-if="tid"> com o identificador {{ tid }}</template> para
            {{ active.nick }} na {{ active.name }}.
          </p>
          <ion-button expand="block" :routerLink="{ name: 'operations' }">Voltar para Operações</ion-button>
        </ion-card-content>
      </ion-card>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonTitle,
  IonToolbar
} from '@ionic/vue'
import { active, mine, operationDetail } from '@/stores/pendura'
import { formatCurrency, formatDateTime } from '@/utils/format'

const route = useRoute()

const tid = computed<string>(() => {
  const param = route.params.tid
  return Array.isArray(param) ? (param[0] ?? '') : (param ?? '')
})

const detail = computed(() => operationDetail(tid.value))

/** The clicked list row(s), expanded from the active user's perspective. */
const mineForTid = computed(() => mine.value.filter(operation => operation.tid === tid.value))
</script>

<style scoped>
.balance {
  font-size: 1.6rem;
  font-weight: 600;
}
.tid {
  font-size: 0.85rem;
}
.row-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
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
