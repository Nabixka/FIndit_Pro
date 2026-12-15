import { createWebHistory, createRouter } from "vue-router";

import Auth from "./Page/Auth.vue";
import Dashboard from "./Page/Dashboard.vue";
import About from "./Page/About.vue";
import Report from "./Page/Report.vue";
import CreateReport from "./Page/CreateReport.vue";
import MyReport from "./Page/MyReport.vue";

const routes = [
    { path : '/', component: Auth, meta: { navfoot: false }},
    { path : '/dashboard', component: Dashboard, meta: { navfoot: true }},
    { path : '/report-items', component: Report, meta: { navfoot: true }},
    { path : '/about', component: About, meta: { navfoot: true }},
    { path : '/report-items/create', component: CreateReport, meta: { navfoot: true }},
    { path: '/my-report', component: MyReport, meta: { navfoot: true }}
]

export const router = createRouter({
    history:createWebHistory(),
    routes
})