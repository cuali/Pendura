<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="dash" href="/tabs/dash">
          <ion-icon aria-hidden="true" :icon="cashOutline" />
          <ion-label>Balanço</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="operations" href="/tabs/operations">
          <ion-icon aria-hidden="true" :icon="documentTextOutline" />
          <ion-label>Operações</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="register" href="/tabs/register">
          <ion-icon aria-hidden="true" :icon="addCircleOutline" />
          <ion-label>Registro</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="account" href="/tabs/account">
          <ion-icon aria-hidden="true" :icon="settingsOutline" />
          <ion-label>Ajustes</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import { IonIcon, IonLabel, IonPage, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/vue'
import { addCircleOutline, cashOutline, documentTextOutline, settingsOutline } from 'ionicons/icons'
</script>
