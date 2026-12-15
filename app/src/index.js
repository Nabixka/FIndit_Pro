import { createWebHistory, createRouter } from "vue-router";

import Auth from "./Page/Auth.vue";
import Dashboard from "./Page/Dashboard.vue";
import ReportDetail from "./Page/ReportDetail.vue";

const routes = [
    { path : '/', component: Auth, meta: { navfoot: false }},
    { path : '/dashboard', component: Dashboard, meta: { navfoot: true }},
    { path : '/report', component: ReportDetail, meta: { navfoot: true }}
]

export const router = createRouter({
    history:createWebHistory(),
    routes
})