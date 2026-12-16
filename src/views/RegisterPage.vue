<template>
  <ion-page>
    <ion-header>
      <ion-toolbar class="royal-toolbar">
        <ion-title>Novo registro de {{ active.nick }} na {{ active.name }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding-horizontal">
      <form @submit.prevent="register">
        <ion-list inset>
          <ion-item v-for="partner in partners" :key="partner.nick">
            <ion-label position="stacked">{{ partner.nick }}</ion-label>
            <ion-input
              :value="transaction[partner.nick]"
              type="number"
              inputmode="decimal"
              placeholder="Valor"
              @ionInput="setAmount(partner.nick, $event)"
            />
          </ion-item>
        </ion-list>
        <ion-button expand="block" type="submit" class="ion-padding">Registrar</ion-button>
      </form>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonTitle,
  IonToolbar
} from '@ionic/vue'
import { active, partners, register as saveTransaction } from '@/stores/pendura'
import { toLocalTimestamp } from '@/utils/format'

const router = useRouter()
const transaction = reactive<Record<string, number | undefined>>({})

function setAmount(nick: string, event: Event): void {
  const raw = (event as CustomEvent<{ value?: string | number | null }>).detail?.value
  transaction[nick] = raw === undefined || raw === null || raw === '' ? undefined : Number(raw)
}

function register(): void {
  const values: Record<string, number> = {}
  for (const [nick, value] of Object.entries(transaction)) {
    if (value !== undefined && Number.isFinite(value)) {
      values[nick] = value
    }
  }
  saveTransaction(toLocalTimestamp(new Date()), values)
  for (const key of Object.keys(transaction)) {
    delete transaction[key]
  }
  router.push('/tabs/operations')
}
</script>
