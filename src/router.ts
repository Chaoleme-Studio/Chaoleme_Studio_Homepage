import { createRouter, createWebHistory } from "vue-router";
import HomeView from "./views/HomeView.vue";
import ProductView from "./views/ProductView.vue";
import JoinView from "./views/JoinView.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", name: "home", component: HomeView },
    { path: "/products/:slug", name: "product", component: ProductView },
    { path: "/join", name: "join", component: JoinView },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) return { el: to.hash, top: 86, behavior: "smooth" };
    return { top: 0 };
  },
});

export default router;
