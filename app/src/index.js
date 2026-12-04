import { createWebHistory, createRouter } from "vue-router";

import Auth from "./Page/Auth.vue";
import Dashboard from "./Page/Dashboard.vue";

const routes = [
    { path : '/', component: Auth },
    { path : '/dashboard', component: Dashboard }
]

export const router = createRouter({
    history:createWebHistory(),
    routes
})