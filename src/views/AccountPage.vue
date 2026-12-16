<template>
  <ion-page>
    <ion-header>
      <ion-toolbar class="royal-toolbar">
        <ion-title>Ajustes</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-list inset>
        <ion-radio-group :value="active.uuid" @ionChange="onRadioChange">
          <ion-item v-for="pending in list" :key="pending.uuid">
            <ion-label @click="onActivate(pending.uuid)">{{ pending.name }}</ion-label>
            <ion-input v-model="pending.nick" :readonly="pending.join" :placeholder="pending.tip" />
            <ion-radio slot="end" :value="pending.uuid" :disabled="!pending.nick" />
          </ion-item>
        </ion-radio-group>

        <ion-item>
          <ion-input v-model="future.name" placeholder="Nova pendura" aria-label="Nova pendura" />
          <ion-input v-model="future.nick" placeholder="Novo apelido" aria-label="Novo apelido" />
          <ion-button slot="end" fill="clear" :disabled="!canCreate" @click="create">
            <ion-icon slot="icon-only" :icon="addCircle" aria-label="Criar pendura" />
          </ion-button>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonRadio,
  IonRadioGroup,
  IonTitle,
  IonToolbar,
  onIonViewWillEnter
} from '@ionic/vue'
import { addCircle } from 'ionicons/icons'
import { activate, active, createAndActivate, pendingList } from '@/stores/pendura'
import type { PendingListItem } from '@/services/types'

const router = useRouter()
const list = ref<PendingListItem[]>(pendingList())
const future = reactive({ name: '', nick: '' })

const canCreate = computed(
  () =>
    future.name !== '' &&
    future.nick !== '' &&
    future.name.toLowerCase() !== future.nick.toLowerCase()
)

function refresh(): void {
  list.value = pendingList()
}

onIonViewWillEnter(refresh)

function onActivate(uuid: string): void {
  if (activate(uuid, list.value)) {
    router.push('/tabs/dash')
  } else {
    refresh()
  }
}

function onRadioChange(event: Event): void {
  const uuid = String((event as CustomEvent<{ value?: string | number | null }>).detail?.value ?? '')
  if (uuid && uuid !== active.uuid) {
    onActivate(uuid)
  }
}

function create(): void {
  if (!canCreate.value) {
    return
  }
  if (createAndActivate(future.name, future.nick)) {
    future.name = ''
    future.nick = ''
    refresh()
    router.push('/tabs/dash')
  } else {
    refresh()
  }
}
</script>
