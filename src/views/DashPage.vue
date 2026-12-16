<template>
  <ion-page>
    <ion-header>
      <ion-toolbar class="royal-toolbar">
        <ion-title>Balanço para {{ active.nick }} na {{ active.name }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-card>
        <ion-card-header>
          <ion-card-title>Balanço</ion-card-title>
        </ion-card-header>
        <ion-card-content class="balance">{{ formatCurrency(balance.leftover / 100) }}</ion-card-content>
      </ion-card>

      <ion-card>
        <ion-card-header>
          <ion-card-title>Parceiros</ion-card-title>
        </ion-card-header>
        <ion-list>
          <ion-item v-for="participant in balance.participants" :key="participant.nick">
            <ion-label>{{ participant.nick }}</ion-label>
            <ion-note slot="end" color="warning">{{ formatCurrency(participant.amount / 100) }}</ion-note>
            <ion-icon slot="end" :icon="heartDislike" color="danger" aria-hidden="true" />
          </ion-item>
        </ion-list>
      </ion-card>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonTitle,
  IonToolbar
} from '@ionic/vue'
import { heartDislike } from 'ionicons/icons'
import { active, balance } from '@/stores/pendura'
import { formatCurrency } from '@/utils/format'
</script>

<style scoped>
.balance {
  font-size: 1.6rem;
  font-weight: 600;
}
</style>
