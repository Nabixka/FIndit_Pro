import { createWebHistory, createRouter } from "vue-router";

import Auth from "./Page/Auth.vue";
import Dashboard from "./Page/Dashboard.vue";
import About from "./Page/About.vue";
import Report from "./Page/Report.vue";
import CreateReport from "./Page/CreateReport.vue";
import MyReport from "./Page/MyReport.vue";
import { isAuthenticated } from "./services/auth-state.js";

const routes = [
    { path : '/auth', component: Auth, meta: { navfoot: false }},
    { path : '/', component: Dashboard, meta: { navfoot: true }},
    { path : '/report-items', component: Report, meta: { navfoot: true }},
    { path : '/about', component: About, meta: { navfoot: true }},
    { path : '/report-items/create', component: CreateReport, meta: { navfoot: true, requiresAuth: true }},
    { path : '/report-items/:uuid/edit', component: CreateReport, meta: { navfoot: true, requiresAuth: true }},
    { path: '/my-report', component: MyReport, meta: { navfoot: true, requiresAuth: true }}
]

export const router = createRouter({
    history:createWebHistory(),
    routes
})

router.beforeEach((to) => {
    if (to.meta.requiresAuth && !isAuthenticated.value) {
        return {
            path: '/auth',
            query: { redirect: to.fullPath }
        }
    }
})