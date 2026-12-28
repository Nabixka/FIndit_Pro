import { createWebHistory, createRouter } from "vue-router";

import Auth from "./Page/Auth.vue";
import Dashboard from "./Page/Dashboard.vue";
import About from "./Page/About.vue";
import Report from "./Page/Report.vue";
import CreateReport from "./Page/CreateReport.vue";
import MyReport from "./Page/MyReport.vue";
import AdminDashboard from "./Page/AdminDashboard.vue";
import NotFound from "./Page/NotFound.vue";
import { isAuthenticated, userRole } from "./services/auth-state.js";

const routes = [
    { path : '/auth', component: Auth, meta: { navfoot: false }},
    { path : '/', component: Dashboard, meta: { navfoot: true }},
    { path : '/report-items', component: Report, meta: { navfoot: true }},
    { path : '/about', component: About, meta: { navfoot: true }},
    { path : '/report-items/create', component: CreateReport, meta: { navfoot: true, requiresAuth: true }},
    { path : '/report-items/:uuid/edit', component: CreateReport, meta: { navfoot: true, requiresAuth: true }},
    { path: '/my-report', component: MyReport, meta: { navfoot: true, requiresAuth: true }},
    { path: '/admin', component: AdminDashboard, meta: { navfoot: false, requiresAuth: true, requiresAdmin: true }},
    { path: '/admin/reports', component: AdminDashboard, meta: { navfoot: false, requiresAuth: true, requiresAdmin: true }},
    { path: '/admin/matches', component: AdminDashboard, meta: { navfoot: false, requiresAuth: true, requiresAdmin: true }},
    { path: '/admin/members', component: AdminDashboard, meta: { navfoot: false, requiresAuth: true, requiresAdmin: true }},
    { path: '/admin/admins', component: AdminDashboard, meta: { navfoot: false, requiresAuth: true, requiresAdmin: true }},
    { path: '/admin/reports/:uuid/edit', component: CreateReport, meta: { navfoot: false, requiresAuth: true, requiresAdmin: true }},
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFound, meta: { navfoot: true }}
]

export const router = createRouter({
    history:createWebHistory(),
    routes
})

router.beforeEach((to) => {
    if(to.meta.requiresAuth && !isAuthenticated.value){
        return {
            path: '/auth',
            query: { redirect: to.fullPath }
        }
    }

    if(to.path === '/auth' && isAuthenticated.value){
        return userRole.value === 'admin' ? '/admin' : '/'
    }

    if(to.meta.requiresAdmin && userRole.value !== 'admin'){
        return '/'
    }

    const isAdminPath = to.path === '/admin' || to.path.startsWith('/admin/')
    if(to.name !== 'not-found' && isAuthenticated.value && userRole.value === 'admin' && !isAdminPath){
        return '/admin'
    }
})