import { createApp } from 'vue';
import { createPinia } from 'pinia';
import router from './router';
import i18n from './i18n';
import { vHaptic } from './directives/haptic';
import App from './App.vue';
import './assets/main.css';

const app = createApp(App);

app.use(createPinia());
app.use(router);
app.use(i18n);

// Регистрируем глобальную директиву
app.directive('haptic', vHaptic);

app.mount('#app');
